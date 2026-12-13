import { createSignal, For } from "solid-js";
import { Sortable, type SortableAnnouncement } from "menhir/sortable";

import "./sortable.css";

const names: Record<string, string> = {
  flour: "Sift the flour",
  eggs: "Beat the eggs",
  mix: "Mix them together",
  bake: "Bake for 40 minutes",
};

function announce({ type, value, place, count }: SortableAnnouncement) {
  const verb = {
    "pick-up": "picked up from",
    move: "moved to",
    drop: "dropped at",
    "put-back": "put back at",
  }[type];
  return `${names[value]} ${verb} place ${place} of ${count}.`;
}

export default function SortableExample() {
  const [order, setOrder] = createSignal(Object.keys(names));
  return (
    <Sortable.Root
      value={order()}
      onValueChange={setOrder}
      aria-label="Steps"
      announce={announce}
      instructions="Press to pick up, then press the step whose place it takes, or use the arrow keys."
      class="sortable"
    >
      <For each={order()}>
        {(id) => (
          <Sortable.Item value={id} class="sortable-item">
            <Sortable.Handle
              aria-label={`Move ${names[id]}`}
              class="sortable-handle"
            >
              <svg
                viewBox="0 0 16 16"
                width="16"
                height="16"
                aria-hidden="true"
              >
                <path d="M3 5.5h10M3 10.5h10" stroke="currentColor" />
              </svg>
            </Sortable.Handle>
            {names[id]}
          </Sortable.Item>
        )}
      </For>
    </Sortable.Root>
  );
}
