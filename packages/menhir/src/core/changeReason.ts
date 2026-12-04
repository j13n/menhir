/**
 * Why a value or the month shown changed, the `reason` of a change
 * callback's details (PLAN.md section 8, "API conventions"), for the
 * components whose changes are not a popup's (`floating/dismissal/reason.ts`
 * has those). Later components add reasons; they do not rename these.
 *
 * - `item-press`: an item was pressed, by pointer, or by Enter or Space,
 *   such as a Calendar's Day, which picks it and shows its month.
 * - `previous-press` and `next-press`: a Calendar's Previous or Next.
 * - `arrow-key`: a key moved focus across the edge of a Calendar's month:
 *   an arrow, Home, End, Page Up or Page Down.
 * - `reset`: a form reset put the value back to its default; the event is
 *   the form's `reset`.
 */
export type ChangeReason =
  "item-press" | "previous-press" | "next-press" | "arrow-key" | "reset";

/**
 * The second argument of a change callback: why, and the key, pointer or
 * `reset` event that caused it. There is no `cancel()`: a consumer keeps
 * the state by controlling it.
 */
export interface ChangeDetails<Reason extends ChangeReason = ChangeReason> {
  readonly reason: Reason;
  readonly event: Event;
}
