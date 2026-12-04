// The test list and the cases left out are in ../README.md.
import type { JSX } from "@solidjs/web";
import { Errored } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  isJSDOM,
  screen,
} from "#test-utils";

import { stubDialog } from "../../../test/dialog/stubDialog.ts";
import {
  dragTo,
  hold,
  moved,
  pause,
  release,
  touchDrag,
} from "../../../test/floating/drag.ts";
import type { Point } from "../../../test/floating/input.ts";
import { centerOf, nextTask, press } from "../../../test/floating/input.ts";
import type { DialogRootProps } from "../../dialog/root/DialogRoot.tsx";
import { Drawer } from "../index.ts";
import type { DrawerPopupProps, DrawerSide } from "../index.ts";

function drawer() {
  return screen.getByRole<HTMLDialogElement>("dialog", { hidden: true });
}
const button = (name: string) =>
  screen.getByRole("button", { name, hidden: true });

/** Where each side's drawer is, in the test: 200 px deep along its edge. */
const placed: Record<DrawerSide, JSX.CSSProperties> = {
  top: { inset: "0 0 auto 0", width: "100%", height: "200px" },
  bottom: { inset: "auto 0 0 0", width: "100%", height: "200px" },
  left: { inset: "0 auto 0 0", width: "200px", height: "100%" },
  right: { inset: "0 0 0 auto", width: "200px", height: "100%" },
  start: {
    "inset-inline": "0 auto",
    inset: "0",
    width: "200px",
    height: "100%",
  },
  end: { "inset-inline": "auto 0", inset: "0", width: "200px", height: "100%" },
};

/** The distance of a drag toward each physical edge. */
const toward = {
  up: (point: Point, by: number) => moved(point, 0, -by),
  down: (point: Point, by: number) => moved(point, 0, by),
  left: (point: Point, by: number) => moved(point, -by, 0),
  right: (point: Point, by: number) => moved(point, by, 0),
};

type SettingsProps = DialogRootProps &
  Pick<DrawerPopupProps, "side" | "swipeThreshold"> & {
    children?: JSX.Element;
    dir?: "ltr" | "rtl";
  };

/** A drawer with every part, placed at its side. */
function Settings(props: SettingsProps) {
  return (
    <div dir={props.dir}>
      <Drawer.Root
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={props.onOpenChange}
      >
        <Drawer.Trigger>Settings</Drawer.Trigger>
        <Drawer.Popup
          class="popup"
          side={props.side}
          swipeThreshold={props.swipeThreshold}
          style={{
            margin: "0",
            padding: "0",
            "max-width": "none",
            "max-height": "none",
            ...placed[props.side ?? "bottom"],
          }}
        >
          <Drawer.Title>Settings</Drawer.Title>
          <Drawer.Description>Changes are saved as you go.</Drawer.Description>
          {props.children}
          <Drawer.Close>Done</Drawer.Close>
        </Drawer.Popup>
      </Drawer.Root>
    </div>
  );
}

describeConformance(
  "<Drawer.Popup />",
  (props) => (
    <Drawer.Root>
      <Drawer.Popup {...props} />
    </Drawer.Root>
  ),
  { tagName: "DIALOG" },
);

describe("<Drawer.Popup />", () => {
  const { render } = createRenderer();
  stubDialog();
  let style: HTMLStyleElement | undefined;
  afterEach(() => {
    vi.restoreAllMocks();
    style?.remove();
    style = undefined;
    getSelection()?.removeAllRanges();
  });
  const addStyles = (css: string) => {
    style = document.head.appendChild(document.createElement("style"));
    style.textContent = css;
  };

  /** Renders an open drawer and returns its centre, where a swipe starts. */
  async function open(props: SettingsProps = {}) {
    const onOpenChange = vi.fn();
    await render(() => (
      <Settings defaultOpen onOpenChange={onOpenChange} {...props} />
    ));
    await nextTask();
    return { onOpenChange, start: centerOf(drawer()) };
  }

  /** A slow drag from `from` to `to`, released where it ends. */
  async function drag(from: Point, ...to: Point[]) {
    await hold(from);
    await dragTo(...to);
    await pause();
    await release(to.at(-1)!);
  }

  const swipeX = () => drawer().style.getPropertyValue("--drawer-swipe-x");
  const swipeY = () => drawer().style.getPropertyValue("--drawer-swipe-y");

  it("renders a <dialog> at the bottom by default, closed until opened", async () => {
    const { user } = await render(() => <Settings />);

    expect(drawer().tagName).toBe("DIALOG");
    expect(drawer().open).toBe(false);
    expect(drawer()).toHaveAttribute("data-side", "bottom");
    expect(drawer()).toHaveAttribute("data-closed", "");

    await user.click(button("Settings"));
    expect(drawer().open).toBe(true);
  });

  it.each<DrawerSide>(["top", "right", "left", "start", "end"])(
    "writes side=%s to data-side as given",
    async (side) => {
      await render(() => <Settings side={side} />);

      expect(drawer()).toHaveAttribute("data-side", side);
    },
  );

  // The scroll lock's, while open: `pinch-zoom` on a Popup that does not
  // scroll itself, so a touch reaches the swipe, and none on one that does,
  // so a touch scrolls it.
  it("sets no touch-action of its own", async () => {
    await render(() => <Settings side="end" />);

    expect(drawer().style.touchAction).toBe("");
  });

  it.skipIf(isJSDOM)(
    "opens modal, named by its Title and described by its Description",
    async () => {
      await open();

      expect(screen.getByRole("dialog")).toBe(drawer());
      expect(drawer().matches(":modal")).toBe(true);
      expect(drawer()).toHaveAccessibleName("Settings");
      expect(drawer()).toHaveAccessibleDescription(
        "Changes are saved as you go.",
      );
    },
  );

  it.skipIf(isJSDOM)(
    "closes on a press on the backdrop, reporting outside-press",
    async () => {
      const { onOpenChange } = await open();
      await press({ x: 5, y: 5 });
      await nextTask();

      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, {
        reason: "outside-press",
        event: expect.objectContaining({ type: "click" }),
      });
      expect(drawer().open).toBe(false);
    },
  );

  describe.skipIf(isJSDOM)("swipe", () => {
    it("closes on a drag toward its edge past the threshold, reporting swipe", async () => {
      const { onOpenChange, start } = await open();
      await drag(start, moved(start, 0, 30), moved(start, 0, 60));
      await nextTask();

      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, {
        reason: "swipe",
        event: expect.objectContaining({ type: "pointerup" }),
      });
      expect(drawer().open).toBe(false);
    });

    it("keeps data-swipe=end and the distance through its exit animation, and removes them once closed", async () => {
      // Long enough never to end during the test.
      addStyles(`
        .popup[data-closed] { animation: slide 10s; }
        @keyframes slide { to { translate: 0 100%; } }
      `);
      const { start } = await open();
      await hold(start);
      await dragTo(moved(start, 0, 30));
      expect(drawer()).toHaveAttribute("data-swipe", "move");
      expect(swipeY()).toBe("30px");
      await dragTo(moved(start, 0, 60));
      await pause();
      await release(moved(start, 0, 60));
      await nextTask();

      expect(drawer()).toHaveAttribute("data-closed", "");
      expect(drawer().open).toBe(true);
      expect(drawer()).toHaveAttribute("data-swipe", "end");
      expect(swipeX()).toBe("0px");
      expect(swipeY()).toBe("60px");

      for (const animation of drawer().getAnimations()) animation.finish();
      await nextTask();
      expect(drawer().open).toBe(false);
      expect(drawer()).not.toHaveAttribute("data-swipe");
      expect(swipeY()).toBe("");
    });

    it("closes on a flick toward its edge short of the threshold", async () => {
      const { onOpenChange, start } = await open();
      await hold(start);
      await pause();
      // Short of the threshold: the last 38 px in a few milliseconds.
      await dragTo(moved(start, 0, 10), moved(start, 0, 48));
      await release(moved(start, 0, 48));

      expect(onOpenChange).toHaveBeenCalledWith(false, {
        reason: "swipe",
        event: expect.objectContaining({ type: "pointerup" }),
      });
    });

    it("stays open on a slow release short of the threshold, with the attribute and distance removed", async () => {
      const { onOpenChange, start } = await open();
      await drag(start, moved(start, 0, 25), moved(start, 0, 49));

      expect(onOpenChange).not.toHaveBeenCalled();
      expect(drawer()).not.toHaveAttribute("data-swipe");
      expect(swipeY()).toBe("");
    });

    it("moves nothing on a drag away from its edge", async () => {
      const { onOpenChange, start } = await open();
      await hold(start);
      await dragTo(moved(start, 0, -40), moved(start, 0, -80));
      expect(swipeY()).toBe("0px");
      await release(moved(start, 0, -80));

      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("takes swipeThreshold", async () => {
      const { onOpenChange, start } = await open({ swipeThreshold: 70 });
      await drag(start, moved(start, 0, 30), moved(start, 0, 60));
      expect(onOpenChange).not.toHaveBeenCalled();

      await drag(start, moved(start, 0, 40), moved(start, 0, 80));
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it.each<[DrawerSide, keyof typeof toward]>([
      ["top", "up"],
      ["left", "left"],
      ["right", "right"],
      ["start", "left"],
      ["end", "right"],
    ])("swipes side=%s away %s, left to right", async (side, direction) => {
      const { onOpenChange, start } = await open({ side });
      await drag(
        start,
        toward[direction](start, 30),
        toward[direction](start, 60),
      );

      expect(onOpenChange).toHaveBeenCalledWith(
        false,
        expect.objectContaining({ reason: "swipe" }),
      );
    });

    it.each<[DrawerSide, keyof typeof toward]>([
      ["start", "right"],
      ["end", "left"],
    ])("swipes side=%s away %s, right to left", async (side, direction) => {
      const { onOpenChange, start } = await open({ side, dir: "rtl" });
      const away = direction === "left" ? "right" : "left";
      await drag(start, toward[away](start, 30), toward[away](start, 60));
      expect(onOpenChange).not.toHaveBeenCalled();

      await drag(
        start,
        toward[direction](start, 30),
        toward[direction](start, 60),
      );
      expect(onOpenChange).toHaveBeenCalledWith(
        false,
        expect.objectContaining({ reason: "swipe" }),
      );
    });

    it("swipes by touch", async () => {
      const { onOpenChange, start } = await open();
      await touchDrag(
        start,
        moved(start, 0, 30),
        moved(start, 0, 60),
        moved(start, 0, 90),
      );
      await nextTask();

      expect(onOpenChange).toHaveBeenCalledWith(
        false,
        expect.objectContaining({ reason: "swipe" }),
      );
    });

    it("does not click the Close a swipe started on, and a press that moves 5 px or less does", async () => {
      const { onOpenChange } = await open();
      const close = centerOf(button("Done"));
      await drag(close, moved(close, 0, 20));
      expect(onOpenChange).not.toHaveBeenCalled();

      await hold(close);
      await dragTo(moved(close, 2, 3));
      await release(moved(close, 2, 3));
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, {
        reason: "close-press",
        event: expect.objectContaining({ type: "click" }),
      });
    });

    it("stays open, back in place, when a controlled drawer keeps open", async () => {
      const onOpenChange = vi.fn();
      await render(() => <Settings open onOpenChange={onOpenChange} />);
      await nextTask();
      const start = centerOf(drawer());
      await drag(start, moved(start, 0, 30), moved(start, 0, 60));
      await afterFlush();

      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(
        false,
        expect.objectContaining({ reason: "swipe" }),
      );
      expect(drawer().open).toBe(true);
      expect(drawer()).not.toHaveAttribute("data-swipe");
      expect(swipeY()).toBe("");
    });

    describe("drags that do not move it", () => {
      it.each<[string, () => JSX.Element]>([
        ["a text input", () => <input aria-label="Field" value="Ada" />],
        ["a textarea", () => <textarea aria-label="Field">Ada</textarea>],
        [
          "editable content",
          () => (
            <div contenteditable aria-label="Field" role="textbox">
              <b>Ada</b>
            </div>
          ),
        ],
      ])("leaves a drag in %s to it", async (_, field) => {
        const { onOpenChange } = await open({ children: field() });
        const point = centerOf(screen.getByRole("textbox", { name: "Field" }));
        await drag(point, moved(point, 0, 30), moved(point, 0, 60));

        expect(onOpenChange).not.toHaveBeenCalled();
        expect(drawer()).not.toHaveAttribute("data-swipe");
      });

      it("leaves a drag on selected text to it", async () => {
        const { onOpenChange } = await open();
        const description = screen.getByText("Changes are saved as you go.");
        getSelection()!.selectAllChildren(description);
        // On the highlight, which is narrower than the paragraph.
        const point = centerOf(getSelection()!.getRangeAt(0));
        await drag(point, moved(point, 0, 30), moved(point, 0, 60));

        expect(onOpenChange).not.toHaveBeenCalled();
      });

      it("swipes from where nothing is selected, though text elsewhere in it is", async () => {
        const { onOpenChange, start } = await open();
        getSelection()!.selectAllChildren(button("Done"));
        // Below the Done button, on none of its text.
        const point = moved(centerOf(button("Done")), 0, 40);
        expect(document.elementFromPoint(point.x, point.y)).toBe(drawer());
        expect(start).toBeDefined();
        await drag(point, moved(point, 0, 20), moved(point, 0, 55));

        expect(onOpenChange).toHaveBeenCalledWith(
          false,
          expect.objectContaining({ reason: "swipe" }),
        );
      });

      it("leaves a drag in content that scrolls to it, even at its scroll edge", async () => {
        const { onOpenChange } = await open({
          children: (
            <div
              data-testid="list"
              style={{ height: "60px", overflow: "auto" }}
            >
              <div style={{ height: "300px" }}>Rows</div>
            </div>
          ),
        });
        const list = screen.getByTestId("list");
        // At its top edge: a drag down would scroll nothing.
        expect(list.scrollTop).toBe(0);
        const point = centerOf(list);
        await drag(point, moved(point, 0, 30), moved(point, 0, 60));
        expect(onOpenChange).not.toHaveBeenCalled();

        list.scrollTop = list.scrollHeight;
        await drag(point, moved(point, 0, 30), moved(point, 0, 60));
        expect(onOpenChange).not.toHaveBeenCalled();
      });

      it("leaves a drag on a Popup that scrolls itself to it, and scrolls it by touch", async () => {
        const { onOpenChange, start } = await open({
          children: <div style={{ height: "600px" }}>Rows</div>,
        });
        // At its top edge, though focus scrolled Done into view: a drag
        // down would scroll nothing.
        drawer().scrollTop = 0;
        await drag(start, moved(start, 0, 30), moved(start, 0, 60));
        expect(onOpenChange).not.toHaveBeenCalled();
        expect(drawer()).not.toHaveAttribute("data-swipe");

        await touchDrag(
          start,
          moved(start, 0, -30),
          moved(start, 0, -60),
          moved(start, 0, -90),
        );
        await nextTask();
        expect(drawer().scrollTop).toBeGreaterThan(0);
        expect(onOpenChange).not.toHaveBeenCalled();
      });

      it("swipes from content that could scroll but does not overflow", async () => {
        const { onOpenChange } = await open({
          children: (
            <div
              data-testid="list"
              style={{ height: "60px", overflow: "auto" }}
            >
              Rows
            </div>
          ),
        });
        const point = centerOf(screen.getByTestId("list"));
        await drag(point, moved(point, 0, 30), moved(point, 0, 60));

        expect(onOpenChange).toHaveBeenCalledWith(
          false,
          expect.objectContaining({ reason: "swipe" }),
        );
      });
    });
  });

  it("keeps its behaviour when render returns a <dialog>", async () => {
    await render(() => (
      <Drawer.Root defaultOpen>
        <Drawer.Popup
          aria-label="Settings"
          side="left"
          render={(props) => <dialog data-custom="" {...props} />}
        />
      </Drawer.Root>
    ));

    expect(drawer()).toHaveAttribute("data-custom", "");
    expect(drawer()).toHaveAttribute("data-side", "left");
    expect(drawer().open).toBe(true);
  });

  it("throws a descriptive error outside Drawer.Root", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <Drawer.Popup />
      </Errored>
    ));

    expect(
      screen.getByText(/must be placed within <Dialog\.Root>/),
    ).toBeInTheDocument();
  });
});
