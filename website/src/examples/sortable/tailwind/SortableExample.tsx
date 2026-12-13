import { createSignal, For } from "solid-js";
import { Sortable, type SortableAnnouncement } from "menhir/sortable";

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
      class="group m-0 flex w-64 max-w-full list-none flex-col gap-2 p-0 text-sm"
    >
      <For each={order()}>
        {(id) => (
          <Sortable.Item
            value={id}
            class="m-0 flex translate-y-(--sortable-y,0) items-center gap-2 rounded-md border border-stone-300 bg-white p-2 group-data-sorting:not-data-dragging:transition-[translate] group-data-sorting:not-data-dragging:duration-150 data-picked-up:relative data-picked-up:z-1 data-picked-up:shadow-lg motion-reduce:transition-none! dark:border-stone-700 dark:bg-stone-900"
          >
            <Sortable.Handle
              aria-label={`Move ${names[id]}`}
              class="grid size-7 cursor-grab place-items-center rounded-sm text-stone-500 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 active:cursor-grabbing dark:text-stone-400"
            >
              <svg viewBox="0 0 16 16" class="size-4" aria-hidden="true">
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
