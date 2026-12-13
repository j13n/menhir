// A sortable list as an app writes it, for Sortable's tests.
import type { JSX } from "@solidjs/web";
import { createSignal, For } from "solid-js";

import { Sortable } from "../../src/sortable/index.ts";
import type { SortableAnnouncement } from "../../src/sortable/index.ts";
import type { SortableRootProps } from "../../src/sortable/root/SortableRoot.tsx";

type StepsProps = Partial<SortableRootProps> & {
  /** The order at first; the list keeps it from there. */
  initial?: string[];
  /** What each item has after its Handle, by value. */
  content?: (value: string) => JSX.Element;
  /** The style of each item, by value. */
  itemStyle?: (value: string) => JSX.CSSProperties;
  /** The values of the disabled items. */
  disabledItems?: string[];
};

/** Four steps, A to D, unless `initial` says otherwise. */
export function Steps(props: StepsProps) {
  const [order, setOrder] = createSignal(() => props.initial ?? [...abcd]);
  return (
    <Sortable.Root
      aria-label="Steps"
      orientation={props.orientation}
      disabled={props.disabled}
      announce={props.announce ?? describe}
      instructions={props.instructions ?? ""}
      class={props.class}
      style={props.style}
      value={props.value ?? order()}
      onValueChange={(value, details) => {
        props.onValueChange?.(value, details);
        setOrder(value);
      }}
    >
      <For each={props.value ?? order()}>
        {(value) => (
          <Sortable.Item
            value={value}
            data-testid={value}
            disabled={props.disabledItems?.includes(value)}
            style={props.itemStyle?.(value)}
          >
            <Sortable.Handle aria-label={`Move ${value}`} />
            {props.content?.(value)}
          </Sortable.Item>
        )}
      </For>
    </Sortable.Root>
  );
}

/** What the tests' app announces. */
function describe({ type, place, count }: SortableAnnouncement) {
  const verb = {
    "pick-up": "Picked up from",
    move: "Moved to",
    drop: "Dropped at",
    "put-back": "Put back at",
  }[type];
  return `${verb} place ${place} of ${count}.`;
}

const abcd = ["A", "B", "C", "D"];
