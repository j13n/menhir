import { createSignal, For } from "solid-js";
import { Sortable } from "menhir/sortable";

export default function SortableInForm() {
  const [order, setOrder] = createSignal(["name", "size", "date"]);
  const [saved, setSaved] = createSignal("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSaved(data.getAll("column").join(", "));
      }}
    >
      <Sortable.Root
        value={order()}
        onValueChange={setOrder}
        aria-label="Columns"
        announce={({ type, value, place, count }) =>
          type === "pick-up"
            ? `${value} picked up.`
            : `${value}, place ${place} of ${count}.`
        }
        instructions="Press to pick up, then press the column whose place it takes, or use the arrow keys."
      >
        <For each={order()}>
          {(column) => (
            <Sortable.Item value={column}>
              <Sortable.Handle>{column}</Sortable.Handle>
              <input type="hidden" name="column" value={column} />
            </Sortable.Item>
          )}
        </For>
      </Sortable.Root>
      <button>Save</button>
      <output>{saved()}</output>
    </form>
  );
}
