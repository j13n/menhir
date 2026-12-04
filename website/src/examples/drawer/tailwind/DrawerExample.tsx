import { Drawer } from "menhir/drawer";

export default function DrawerExample() {
  return (
    <Drawer.Root>
      <Drawer.Trigger class="cursor-pointer rounded-md border border-stone-300 px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:border-stone-600">
        Filters
      </Drawer.Trigger>
      {/* Follows the pointer by --drawer-swipe-y, slides back when let go
          short, and leaves from where it was let go. */}
      <Drawer.Popup class="mx-auto mt-auto mb-0 box-border max-h-[85dvh] w-full max-w-lg translate-y-[var(--drawer-swipe-y,0px)] rounded-t-xl bg-white px-6 pt-3 pb-6 text-sm text-inherit transition-[translate] duration-200 ease-out backdrop:bg-black/40 backdrop:transition-opacity backdrop:duration-200 data-closed:translate-y-full data-closed:backdrop:opacity-0 data-[swipe=move]:transition-none data-[swipe=move]:select-none motion-reduce:transition-none dark:bg-stone-900 starting:open:translate-y-full starting:open:backdrop:opacity-0">
        {/* A sign that it can be swiped: nothing to read out. */}
        <div
          class="mx-auto mb-4 h-1.5 w-12 rounded-full bg-stone-300 dark:bg-stone-600"
          aria-hidden="true"
        />
        <Drawer.Title class="m-0 text-base font-semibold">Filters</Drawer.Title>
        <Drawer.Description class="mt-2 mb-4 text-stone-600 dark:text-stone-400">
          Swipe down, or press Done, to close.
        </Drawer.Description>
        <label class="flex items-center gap-2 py-2">
          <input type="checkbox" name="in-stock" checked /> In stock
        </label>
        <label class="flex items-center gap-2 py-2">
          <input type="checkbox" name="on-sale" /> On sale
        </label>
        {/* A visible way to close, so the swipe is never the only one. */}
        <Drawer.Close class="mt-4 w-full cursor-pointer rounded-md border border-stone-300 px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:border-stone-600">
          Done
        </Drawer.Close>
      </Drawer.Popup>
    </Drawer.Root>
  );
}
