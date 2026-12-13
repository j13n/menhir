import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createSignal,
  createUniqueId,
  flush,
  omit,
  onFlush,
  onSettled,
  Show,
} from "solid-js";

import type { ChangeDetails } from "../../core/changeReason.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { SortableRootContext } from "./SortableRootContext.ts";
import type { SortableRootContextValue } from "./SortableRootContext.ts";

/** Why the order changed, and the event that changed it. */
export type SortableChangeDetails = ChangeDetails<"item-press" | "drag">;

/** What happened to an item, for `announce` to put into words. */
export interface SortableAnnouncement {
  /**
   * It was picked up, moved to another place, dropped there, or put back
   * where it was.
   */
  readonly type: "pick-up" | "move" | "drop" | "put-back";
  /** The item's value. */
  readonly value: string;
  /** Its place in the list, from 1. */
  readonly place: number;
  /** The number of items in the list. */
  readonly count: number;
}

export interface SortableRootProps extends JSX.HTMLAttributes<HTMLElement> {
  /** The items' values, in order. Render an Item for each. */
  value: string[];
  /**
   * Called with the values in their new order when an item is dropped in
   * another place. The list changes only if `value` does.
   */
  onValueChange?: (value: string[], details: SortableChangeDetails) => void;
  /** Whether the items are in a column or in a row. Default `"vertical"`. */
  orientation?: "horizontal" | "vertical";
  /** Whether no item can be picked up. */
  disabled?: boolean;
  /**
   * The words a screen reader hears as an item is moved, in the app's
   * language. Return nothing to announce nothing.
   */
  announce: (announcement: SortableAnnouncement) => string | undefined;
  /**
   * How to use a Handle, read as its description: press it, then press the
   * item whose place it takes, or use the arrow keys. In the app's
   * language.
   */
  instructions: string;
  /** Renders the list as another element, such as an `<ol>`. Read once. */
  render?: RenderProp;
}

/** The item that is picked up. Replaced, not changed, as it moves. */
interface Picked {
  readonly value: string;
  /** The list's order, and the index the item had and is shown at. */
  readonly order: readonly string[];
  readonly from: number;
  readonly to: number;
  /**
   * Where each item starts and ends along the list, in its order, while
   * none is moved: pixels that grow toward the list's end, so from the
   * right when right to left.
   */
  readonly places: readonly (readonly [start: number, end: number])[];
  /** -1 in a list that runs right to left, else 1. */
  readonly sign: number;
  /** The pointer that drags it, unless keys or presses move it. */
  readonly pointer?: number;
  readonly handle: HTMLElement;
}

/**
 * A list whose items the user puts in another order: a `<ul>` around
 * `Sortable.Item`s. The order is the app's: the list asks for a new one
 * through `onValueChange`, once the item is dropped, and moves no element
 * itself. While an item is picked up each item has its distance from its
 * place in `--sortable-y`, or `--sortable-x` in a row, for the stylesheet.
 */
export function SortableRoot(props: SortableRootProps) {
  const instructionsId = createUniqueId();
  const elements = new Map<string, HTMLElement>();
  let list: HTMLElement | undefined;
  const horizontal = () => props.orientation === "horizontal";

  // The item that is picked up, for the event handlers, which may run
  // again before the signal that follows it has changed.
  let current: Picked | undefined;
  const [picked, setPicked] = createSignal<Picked>();
  // While it is dragged: how far it is from its place, in pixels on the
  // screen; where on the screen the drag started and the pointer is, along
  // the list; and the frame that scrolls.
  const [offset, setOffset] = createSignal(0);
  let start: number;
  let point: number;
  let frame: number;
  // Shows the dragged item where the pointer is.
  let place: () => void;
  // Whether a drag ended this press, whose click is then swallowed.
  let dragged = false;
  // A new object for each message, so that one equal to the last is a new
  // node, which is read again.
  const [message, setMessage] = createSignal<{ text?: string }>();

  const announce = (
    type: SortableAnnouncement["type"],
    { value, order }: Picked,
    index: number,
  ) =>
    setMessage({
      text: props.announce({
        type,
        value,
        place: index + 1,
        count: order.length,
      }),
    });

  const along = (event: PointerEvent) =>
    horizontal() ? event.clientX : event.clientY;

  // Where the list's content starts on the screen. It moves as the list, or
  // anything around it, scrolls.
  const origin = () => {
    const { left, top } = list!.getBoundingClientRect();
    return horizontal() ? left - list!.scrollLeft : top - list!.scrollTop;
  };

  const pickUp = (value: string, handle: HTMLElement, press?: PointerEvent) => {
    if (current) {
      // A drag, while keys or presses had another item picked up. Put back
      // now, since the places are measured below.
      end();
      flush();
    }
    // Copied, so that a store's array is compared as it was.
    const order = [...props.value];
    const missing = order.find((item) => !elements.has(item));
    if (missing !== undefined) {
      if (isDev)
        console.warn(
          `[menhir] There is no Sortable.Item with the value "${missing}", so nothing can be picked up. Render an Item for each value of Sortable.Root.`,
        );
      return;
    }
    const sign =
      horizontal() && getComputedStyle(list!).direction === "rtl" ? -1 : 1;
    const places = order.map((item): [number, number] => {
      const rect = elements.get(item)!.getBoundingClientRect();
      return !horizontal()
        ? [rect.top, rect.bottom]
        : sign < 0
          ? [-rect.right, -rect.left]
          : [rect.left, rect.right];
    });
    const from = order.indexOf(value);
    current = {
      value,
      order,
      from,
      to: from,
      places,
      sign,
      pointer: press?.pointerId,
      handle,
    };
    setPicked(current);
    announce("pick-up", current, from);
    document.addEventListener("keydown", onKeyDown, true);
    if (press) {
      dragged = true;
      point = start = along(press);
      setOffset(0);
      follow(start - origin());
    }
    // Safari focuses no button that is pressed, and a screen reader on a
    // phone none that it clicks; the keys, and leaving the list, need it.
    else handle.focus();
  };

  /**
   * On each frame of a drag, scrolls what the pointer is near the edge of
   * and moves the item under the pointer, which was `pressedAt` pixels from
   * the start of the list's content when the drag started.
   */
  const follow = (pressedAt: number) => {
    const { places, from, sign } = current!;
    const last = places.length - 1;
    const [itemStart, itemEnd] = places[from]!;
    const middle = (index: number) =>
      (places[index]![0] + places[index]![1]) / 2;
    const scrollers = scrollersOf(list!, horizontal());
    place = () => {
      // Within the list, so that the item does not make the page longer,
      // which would scroll on forever.
      const by = Math.max(
        places[0]![0] - itemStart,
        Math.min(
          places[last]![1] - itemEnd,
          sign * (point - origin() - pressedAt),
        ),
      );
      setOffset(by * sign);
      // It takes the place of each item whose middle its leading edge has
      // passed, which holds whatever their sizes are.
      let to = from;
      while (to < last && itemEnd + by > middle(to + 1)) to++;
      while (to && to <= from && itemStart + by < middle(to - 1)) to--;
      moveTo(to);
    };
    let previous: number | undefined;
    const step = (time: number) => {
      frame = requestAnimationFrame(step);
      // A tab that was in the background has had no frame for long.
      scroll(Math.min(50, time - (previous ?? time)));
      previous = time;
      place();
    };
    // Scrolls the innermost scroller that can, toward the edge that the
    // pointer has moved to: faster the nearer it is, up to 750 px a second.
    const scroll = (elapsed: number) => {
      const key = horizontal() ? "scrollLeft" : "scrollTop";
      for (const scroller of scrollers) {
        const rect = scroller.getBoundingClientRect();
        const [low, high] =
          scroller === document.scrollingElement
            ? [0, horizontal() ? innerWidth : innerHeight]
            : horizontal()
              ? [rect.left, rect.right]
              : [rect.top, rect.bottom];
        const into =
          point > start
            ? Math.min(60, Math.max(0, point - high + 40))
            : Math.max(-60, Math.min(0, point - low - 40));
        const before = scroller[key];
        scroller.scrollBy({
          [horizontal() ? "left" : "top"]: (into * elapsed) / 80,
          behavior: "instant",
        });
        if (scroller[key] !== before) return;
      }
    };
    frame = requestAnimationFrame(step);
  };

  const moveTo = (to: number) => {
    if (to === current!.to) return;
    current = { ...current!, to };
    setPicked(current);
    announce("move", current, to);
  };

  const stop = () => {
    document.removeEventListener("keydown", onKeyDown, true);
    cancelAnimationFrame(frame);
    current = undefined;
  };

  /** Drops the item where it is shown, or puts it back without `details`. */
  const end = (details?: SortableChangeDetails) => {
    const ended = current!;
    const { value, order, from, to, pointer, handle } = ended;
    stop();
    const focused = document.activeElement as HTMLElement | null;
    if (details && to !== from) {
      const next = order.filter((item) => item !== value);
      next.splice(to, 0, value);
      // Chromium scrolls a focused element that is moved into view, so a
      // drop at the edge of the screen would make the page jump. Focus is
      // back below.
      if (pointer !== undefined && list!.contains(focused)) focused!.blur();
      props.onValueChange?.(next, details);
    }
    // After the consumer's own write, and not held by async work it starts
    // (PLAN.md section 8, "A part's own state is not held by its consumer's
    // async work"). Nothing is painted in between.
    onFlush(() => {
      setPicked(current);
      announce(details ? "drop" : "put-back", ended, details ? to : from);
    });
    // Focus reads the layout, so it waits for the distances to be gone. A
    // disabled item's Handle, if the drop was on it, can no longer have it.
    if (list!.contains(focused)) onFlush(() => refocus(focused, handle));
  };

  /**
   * Focuses the first of `elements` that can have focus, if it was lost
   * and not moved elsewhere by the consumer.
   */
  const refocus = (...elements: (Element | null | undefined)[]) => {
    const active = document.activeElement;
    if (active === document.body || active?.matches(":disabled"))
      (
        elements.find(
          (element) =>
            list!.contains(element!) && !element!.matches(":disabled"),
        ) as HTMLElement | undefined
      )?.focus({ preventScroll: true });
  };

  // On the document, in the capture phase, so that Escape does not also
  // close a dialog around the list.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const { key } = event;
    const { from, to, order, sign, pointer } = current!;
    const last = order.length - 1;
    const [previous, next] = !horizontal()
      ? ["ArrowUp", "ArrowDown"]
      : sign < 0
        ? ["ArrowRight", "ArrowLeft"]
        : ["ArrowLeft", "ArrowRight"];
    const target =
      key === previous
        ? Math.max(0, to - 1)
        : key === next
          ? Math.min(last, to + 1)
          : key === "Home"
            ? 0
            : key === "End"
              ? last
              : undefined;
    if (key === "Escape") end();
    else if (target !== undefined && pointer === undefined) {
      moveTo(target);
      // The item there is about where the moved one will be shown. At the
      // moved one's own place, that is the one that made room for it.
      const there = target === from ? target + Math.sign(to - from) : target;
      elements
        .get(order[there]!)!
        .scrollIntoView({ block: "nearest", inline: "nearest" });
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  // A press while an item is picked up places it, and reaches nothing else.
  const onClick = (event: MouseEvent) => {
    // A click by a key, or by a screen reader, ends no drag.
    const swallowed = dragged && event.detail > 0;
    if (swallowed) dragged = false;
    if (!current && !swallowed) return;
    event.preventDefault();
    event.stopPropagation();
    // During a drag only the release drops the item.
    if (!current || swallowed || current.pointer !== undefined) return;
    const { order, from } = current;
    const index = order.findIndex((item) =>
      elements.get(item)?.contains(event.target as Node),
    );
    if (index < 0) return;
    // Its own item: where it is shown. Another: the place that is shown at.
    if (index !== from) moveTo(index + shift(current, index));
    end({ reason: "item-press", event });
  };

  // An item that is picked up belongs to the order it was picked up from.
  createEffect(
    // What has focus is read before the elements move.
    () => [[...props.value], list?.ownerDocument.activeElement] as const,
    ([value, focused]) => {
      if (
        current &&
        (value.length !== current.order.length ||
          value.some((item, index) => item !== current!.order[index]))
      )
        end();
      // Moving an element takes its focus, in a browser without
      // `moveBefore`, also when the app takes the order later than the drop.
      refocus(focused);
    },
  );
  onSettled(() => stop);

  const context: SortableRootContextValue = {
    instructionsId: () => (props.instructions ? instructionsId : undefined),
    disabled: () => props.disabled,
    variable: () => (horizontal() ? "--sortable-x" : "--sortable-y"),
    sorting: () => !!picked(),
    pickedUp: (value) => picked()?.value === value,
    dragging: (value) => {
      const now = picked();
      return now?.value === value && now.pointer !== undefined;
    },
    distance: (value) => {
      const now = picked();
      if (!now) return undefined;
      const { order, from, to, places, sign, pointer } = now;
      const index = order.indexOf(value);
      if (index === from && pointer !== undefined) return offset();
      const by = shift(now, index);
      return (
        sign *
        (index === from
          ? to > from
            ? places[to]![1] - places[from]![1]
            : places[to]![0] - places[from]![0]
          : by < 0
            ? places[from]![0] - places[from + 1]![0]
            : by && places[from]![1] - places[from - 1]![1])
      );
    },
    register: (value, element) => {
      elements.set(value, element);
      return () => {
        if (elements.get(value) === element) elements.delete(value);
      };
    },
    pickUp,
    drag: (event) => {
      if (event.pointerId === current?.pointer) point = along(event);
    },
    drop: (event) => {
      if (event.pointerId !== current?.pointer) return;
      // The last move may be later than the last frame.
      point = along(event);
      place();
      end({ reason: "drag", event });
    },
    lose: (event) => {
      if (event.pointerId === current?.pointer) end();
    },
    putBack: (value) => {
      if (value === current?.value) end();
    },
  };

  const ownProps: ElementProps = {
    get "data-horizontal"() {
      return horizontal() ? "" : undefined;
    },
    get "data-vertical"() {
      return horizontal() ? undefined : "";
    },
    get "data-sorting"() {
      return picked() ? "" : undefined;
    },
    get "data-disabled"() {
      return props.disabled ? "" : undefined;
    },
    ref: (element) => {
      list = element;
      element.addEventListener("click", onClick, true);
      element.addEventListener("pointerdown", () => (dragged = false), true);
      element.addEventListener("mousedown", (event) => {
        // The press that places the item leaves focus on its Handle.
        if (current) event.preventDefault();
      });
      element.addEventListener("focusout", (event) => {
        if (
          current &&
          current.pointer === undefined &&
          !element.contains(event.relatedTarget as Node | null)
        )
          end();
      });
    },
  };
  const elementProps = mergeElementProps(
    ownProps,
    omit(
      props,
      "render",
      "value",
      "onValueChange",
      "orientation",
      "disabled",
      "announce",
      "instructions",
    ),
  );
  return (
    <SortableRootContext value={context}>
      {renderElement(props, elementProps, (p) => (
        <ul {...p} />
      ))}
      <span id={instructionsId} hidden>
        {props.instructions}
      </span>
      <span aria-live="assertive" style={visuallyHidden}>
        <Show when={message()} keyed>
          {(now) => <span>{now.text}</span>}
        </Show>
      </span>
    </SortableRootContext>
  );
}

/**
 * How many places the item at `index` is shown from its own, to make room
 * for the one picked up: -1, 0 or 1.
 */
function shift({ from, to }: Picked, index: number): number {
  return index > from && index <= to ? -1 : index < from && index >= to ? 1 : 0;
}

/**
 * What can scroll along the list: the list and the elements around it,
 * from the inside out, and the page, unless a modal popup has locked it.
 */
function scrollersOf(list: HTMLElement, horizontal: boolean): Element[] {
  const found: Element[] = [];
  for (let node: Element | null = list; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    const overflow = horizontal ? style.overflowX : style.overflowY;
    if (
      node === document.scrollingElement
        ? overflow !== "hidden"
        : /auto|scroll/.test(overflow)
    )
      found.push(node);
  }
  return found;
}

// Hidden from sight but not from a screen reader, which reads the region.
const visuallyHidden =
  "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none";
