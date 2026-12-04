import { Calendar } from "menhir/calendar";

const nav =
  "size-8 cursor-pointer rounded-md text-xl hover:bg-stone-100 data-disabled:cursor-default data-disabled:opacity-40 dark:hover:bg-stone-800";

export default function CalendarExample() {
  return (
    <Calendar.Root
      name="date"
      defaultValue="2026-12-04"
      locale="en-US"
      class="inline-flex flex-col gap-2 text-sm"
    >
      <div class="flex items-center justify-between">
        <Calendar.Previous aria-label="Previous month" class={nav}>
          ‹
        </Calendar.Previous>
        <Calendar.Heading class="font-semibold" />
        <Calendar.Next aria-label="Next month" class={nav}>
          ›
        </Calendar.Next>
      </div>
      <Calendar.Grid class="border-collapse">
        <Calendar.GridHead>
          {(weekday) => (
            <Calendar.HeadCell
              weekday={weekday}
              class="w-9 pb-1 font-normal text-stone-500"
            />
          )}
        </Calendar.GridHead>
        <Calendar.GridBody>
          {(week) => (
            <Calendar.Week week={week}>
              {(date) => (
                <Calendar.Day
                  date={date}
                  class="size-9 cursor-pointer rounded-md text-center outline-none hover:bg-stone-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-stone-500 data-disabled:cursor-default data-disabled:line-through data-disabled:opacity-40 data-outside-month:text-stone-400 data-selected:bg-stone-900 data-selected:text-white data-today:font-bold data-today:underline dark:hover:bg-stone-800 dark:data-selected:bg-stone-100 dark:data-selected:text-stone-900"
                />
              )}
            </Calendar.Week>
          )}
        </Calendar.GridBody>
      </Calendar.Grid>
    </Calendar.Root>
  );
}
