/**
 * Why a value or the month shown changed, the `reason` of a change
 * callback's details (PLAN.md section 8, "API conventions"), for the
 * components whose changes are not a popup's (`floating/dismissal/reason.ts`
 * has those). Later components add reasons; they do not rename these.
 *
 * - `item-press`: an item was pressed, by pointer, or by Enter or Space,
 *   such as a Calendar's Day, which picks it and shows its month, or a
 *   Sortable's item, which drops the one picked up.
 * - `previous-press` and `next-press`: a Calendar's Previous or Next.
 * - `arrow-key`: a key moved focus across the edge of a Calendar's month:
 *   an arrow, Home, End, Page Up or Page Down; or Down Arrow opened a Date
 *   Picker, which showed its date's month.
 * - `reset`: a form reset put the value back to its default; the event is
 *   the form's `reset`.
 * - `input-change`: the user typed a date in a Date Picker's Input,
 *   committed on blur or Enter, or, while its popup is open, one that moved
 *   the Calendar to its month.
 * - `trigger-press`: a Date Picker's Trigger opened the popup, which showed
 *   its date's month.
 * - `drag`: an item was dragged by the pointer and let go, such as a
 *   Sortable's. One that keys or presses moved is an `item-press`.
 */
export type ChangeReason =
  | "item-press"
  | "previous-press"
  | "next-press"
  | "arrow-key"
  | "reset"
  | "input-change"
  | "trigger-press"
  | "drag";

/**
 * The second argument of a change callback: why, and the key, pointer or
 * `reset` event that caused it. There is no `cancel()`: a consumer keeps
 * the state by controlling it.
 */
export interface ChangeDetails<Reason extends ChangeReason = ChangeReason> {
  readonly reason: Reason;
  readonly event: Event;
}
