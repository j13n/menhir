import { Calendar } from "menhir/calendar";
import { DatePicker } from "menhir/date-picker";

const nav =
  "size-8 cursor-pointer rounded-md text-xl hover:bg-stone-100 data-disabled:cursor-default data-disabled:opacity-40 dark:hover:bg-stone-800";

export default function DatePickerExample() {
  return (
    <div class="grid w-48 gap-1.5 text-sm">
      <label for="due">Due date</label>
      <DatePicker.Root id="due" name="due" locale="en-US" class="flex">
        <DatePicker.Input class="min-w-0 flex-1 rounded-l-md border border-stone-300 bg-transparent px-2 py-1 tabular-nums focus-visible:relative focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-stone-500 dark:border-stone-700" />
        <DatePicker.Trigger
          class="-ms-px cursor-pointer rounded-r-md border border-stone-300 px-2 dark:border-stone-700"
          label={(date) => (date ? `Change date, ${date}` : "Choose date")}
        >
          📅
        </DatePicker.Trigger>
        <DatePicker.Popup
          aria-label="Choose date"
          sideOffset={4}
          class="m-0 rounded-lg border border-stone-200 bg-white p-3 text-inherit shadow-lg outline-none transition-opacity duration-100 data-closed:opacity-0 dark:border-stone-800 dark:bg-stone-900 starting:data-open:opacity-0"
        >
          <Calendar.Root class="flex flex-col gap-2">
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
        </DatePicker.Popup>
      </DatePicker.Root>
    </div>
  );
}
