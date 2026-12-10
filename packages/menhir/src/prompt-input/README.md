# Prompt Input

A multi-line field where a person writes a message to an assistant and
sends it, stops a reply while it is written, recalls earlier prompts with
the arrow keys, and speaks instead of typing (#350; PLAN.md section 8, "API
conventions", "Prompt inputs"). Its text field is Input's Root rendering a
`<textarea>` (`src/input/README.md`), whose decisions it keeps for the
value: Prompt Input builds on Input (`simpleBases` in
`packages/menhir/layers.ts`).

Attachments are #351, in this entry point: the Root is where files will be
dropped, and `onSubmit` receives an object that will grow a `files` field.

## When to use it

Use Prompt Input for the field at the bottom of a chat with an assistant:
Enter sends, Shift+Enter is a new line, and while a reply is written the
send button stops it. Use Input with a `<textarea>` for any other
multi-line text, and Form for a form of several fields.

## Sources

In order of precedence (PLAN.md section 8). No WAI-ARIA pattern covers a
prompt field as a whole: the button pattern decides the Speech toggle, the
HTML standard the field and the form, and "Decisions" records what was
decided where they stop.

| Source                                                                                                                                                                                                                                                                                                                                                                                                                               | Read       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| Solid 2.0 idioms: AGENTS.md and `node_modules/solid-js/CHEATSHEET.md` (solid-js 2.0.1)                                                                                                                                                                                                                                                                                                                                               | 2026-12-10 |
| HTML standard, [the textarea element](https://html.spec.whatwg.org/multipage/form-elements.html#the-textarea-element): its raw value, `rows`, `required`, and that setting `value` moves the selection to the end of the text                                                                                                                                                                                                        | 2026-12-10 |
| HTML standard, [form submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#form-submission-2): `requestSubmit()` validates the form's controls and fires `submit`, which `submit()` does not; implicit submission clicks the form's default button, and a `disabled` default button blocks it                                                                                                          | 2026-12-10 |
| HTML standard, [focus fixup](https://html.spec.whatwg.org/multipage/interaction.html#focus-fixup-rule): a focused element that is disabled loses focus to the body, which is why Submit and Speech are `aria-disabled`                                                                                                                                                                                                               | 2026-12-10 |
| UI Events, [composition events](https://w3c.github.io/uievents/#events-compositionevents) and `KeyboardEvent.isComposing`: keys while an input method composes; WebKit sends the Enter that commits a composition after `compositionend`, with `isComposing` false and `keyCode` 229                                                                                                                                                 | 2026-12-10 |
| CSS Basic User Interface 4, [`field-sizing`](https://drafts.csswg.org/css-ui-4/#field-sizing): `content` sizes a control to its text, within `min-height` and `max-height`. Chrome and Edge 123, Safari 26.2, Firefox 152: Baseline Newly available in June 2026, so not yet in every browser of PLAN.md section 5 ([web.dev, June 2026](https://web.dev/blog/web-platform-06-2026), [caniuse](https://caniuse.com/wf-field-sizing)) | 2026-12-10 |
| The Web Speech API, [speech recognition](https://webaudio.github.io/web-speech-api/#speechreco-section), for the docs page's dictation example: `SpeechRecognition` (`webkitSpeechRecognition` in Chromium and Safari), `interimResults`, `continuous`, the `result` and `end` events. Firefox has no speech recognition                                                                                                             | 2026-12-10 |
| WAI-ARIA [button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) (no date on the page): a toggle button has `aria-pressed`, and its name does not change with its state; Enter and Space press it                                                                                                                                                                                                                         | 2026-12-10 |
| Size: PLAN.md section 6, rules 4 and 6. An app with Input and Prompt Input pays for Input once                                                                                                                                                                                                                                                                                                                                       | 2026-12-10 |

## Shape

`PromptInput.Root` renders a `<form>` and holds the text, the reply's
status and where the history is. `PromptInput.Textarea` renders Input's
Root as a `<textarea>`. `PromptInput.Submit` is a native `<button>` that
sends, and stops a reply while one is written. `PromptInput.Speech` is a
toggle button, `<button type="button" aria-pressed>`, for the app's speech.

```tsx
import { PromptInput } from "menhir/prompt-input";

const [status, setStatus] = createSignal<PromptInputStatus>("ready");
const [prompts, setPrompts] = createSignal<string[]>([]);

<PromptInput.Root
  aria-label="Message the assistant"
  status={status()}
  history={prompts()}
  onSubmit={async ({ text }) => {
    setPrompts((list) => [...list, text]);
    setStatus("streaming");
    try {
      await sendToAssistant(text);
    } finally {
      setStatus("ready");
    }
  }}
  onStop={() => {
    setStatus("stopping");
    stopReply();
  }}
>
  <PromptInput.Textarea aria-label="Message" placeholder="Ask anything" />
  <PromptInput.Speech aria-label="Dictate" active={listening()} onActiveChange={toggleDictation} />
  <PromptInput.Submit aria-label={status() === "ready" ? "Send" : "Stop"} />
</PromptInput.Root>
```

`PromptInput.Root` takes every attribute of a `<form>` but `onSubmit`, and:

- `value`, `defaultValue` (`""`) and `onValueChange(value, { reason, event })`,
  as Input's: the text, with the reasons `input-change`, `reset`, `submit`
  (the field emptied as the prompt was sent), `submit-error` (the text
  brought back after a failed submit) and `arrow-key` (a prompt recalled).
- `onSubmit({ text })`: called when a prompt is sent. It may return a
  Promise; a rejected one, or a throw, brings the text back.
- `status`: `"ready"` (the default), `"streaming"` or `"stopping"`, the app's
  state of a reply. `onStop()`: called when Stop is pressed.
- `history`: the app's earlier prompts, newest last.

`PromptInput.Textarea` takes every attribute of a `<textarea>`.
`PromptInput.Submit` takes a button's. `PromptInput.Speech` takes a button's
and `active` and `onActiveChange(active)`.

Every part has `data-ready`, `data-streaming` or `data-stopping`, by the
status. Submit and Speech have `data-disabled` while they do nothing, and
Speech `data-pressed` or `data-unpressed`.

### Decisions

- **A component, not a recipe** (decided before #350 was written). What an
  app gets wrong is behaviour, not styling: Enter that submits while an
  input method composes, a Stop that a second Enter skips, a history that
  takes over the caret.
- **Four parts: Root, Textarea, Submit and Speech.** Each does what its
  element cannot do alone: the Root submits, clears and holds the history,
  the Textarea sends on Enter and recalls on the arrow keys, Submit changes
  with the status, and Speech is disabled while a reply is written. No
  Toolbar or footer part: a row of buttons under the field is a `<div>`,
  markup. No Stop part: Submit is Stop ("One button" below).
- **The Root renders a `<form>`** (decided before #350). Enter calls the
  form's `requestSubmit()`, so the browser validates the form's controls, a
  model picker's hidden input among them, before `submit`. The Root cancels
  every `submit` once hydrated: a prompt is sent by the app, not by a page
  load. Before hydration, Submit posts the form natively, so a `name` on the
  Textarea and the form's `action` make a server-rendered page work without
  JavaScript, and a `required` Textarea keeps an empty one from being sent.
- **A plain form, not a landmark of its own.** A `<form>` is a `form`
  landmark only once it has a name; the app gives the Root `aria-label`
  when its page has other forms, or leaves the chat's own region to name
  it. Menhir writes no text, since it does not know the app's language.
- **The value is Input's**: `value`, `defaultValue` and `onValueChange`,
  on the Root, since the Root sends, clears and recalls it, and the Submit
  reads it. Held through `createControllableSignal`, and handed to Input's
  Root as a controlled value, so a declined edit, an input method and a form
  reset hold as Input settled them; uncontrolled, the Root holds the text,
  since Submit needs to know whether it is empty. `defaultValue` is what a
  form reset puts back. Native `onInput` and `onChange` on the Textarea run
  as written.
- **`onSubmit` on the Root replaces the form's own handler** (decided
  before #350): the Root cancels the native `submit` and calls `onSubmit`
  with the message, `{ text }`, which #351 grows by `files`. The message is
  what a person sends; its `text` is the prompt. The form's event is left
  out ("Left out"), so the name does not carry two signatures.
- **`onSubmit` is called with the text as written**, not trimmed. Leading
  spaces indent code and a trailing new line may be meant; `text.trim()` is
  one call for an app that wants it, and there is no untrimming. Text that
  is empty or only whitespace is never sent: Enter does nothing, and Submit
  is disabled.
- **Sending clears the field, and a rejected submit brings the text back**
  (decided before #350). The field is emptied in the `submit` event
  (`submit`), and the history leaves any recalled prompt. When `onSubmit`
  returns a Promise that rejects, or throws, the text comes back
  (`submit-error`) if the field is still empty; text the person has
  written since is kept, and the app, which has the sent text, shows the
  error. A throw is a failed submit as a rejection is: the field was
  emptied before `onSubmit` ran, so without it the prompt would be lost.
  The error is handled by Prompt Input and not thrown again: the app
  reports it in its own `onSubmit`, where it awaits its request.
- **No pending state of its own** while `onSubmit`'s Promise is pending.
  The app's `status` says that a reply is in progress, and an app sets it
  to `streaming` in `onSubmit` before it awaits; a second state of
  Menhir's would disagree with it. While the Promise is pending and the
  status still `ready`, a new prompt can be sent, as the field is empty
  until the person writes one.
- **Enter sends, Shift+Enter is a new line** (decided before #350). Enter
  with Ctrl, Alt or Meta sends too: only Shift asks for a line. Enter
  inserts no new line in any case but Shift's, so a habitual Enter on an
  empty field or during a reply leaves the text as it was. Enter does
  nothing while an input method composes: `isComposing`, or `keyCode` 229,
  the Enter that ends a composition in WebKit, which sends it after
  `compositionend`.
- **The field grows with its text** (decided before #350): the Textarea
  sets `field-sizing: content` in its own `style`, which the app's `style`
  overrides, and the app sets the maximum, `max-height`, with `overflow-y:
auto` so the field scrolls inside it. `rows="1"` is its default, so a
  browser that sizes it from `rows` starts at one line. Where the browser
  lacks `field-sizing`, a fallback sets the `height` from `scrollHeight` on
  each change of the text, read through `CSS.supports` once mounted: four
  lines, with no listener of its own and no `ResizeObserver`, so a change
  of width there is followed at the next edit. It reads the border-box
  height, so the docs' CSS sets `box-sizing: border-box`.
- **The status is the app's**, given as a controlled `status` (decided
  before #350): `"ready"`, `"streaming"` or `"stopping"`, with `onStop`.
  While `streaming`, Enter sends nothing and Submit is Stop, which calls
  `onStop`; while `stopping`, Stop is disabled. The Textarea stays editable
  throughout, so a person can write the next message, recall earlier ones
  and edit them. There is no `defaultStatus`: only the app knows when a
  reply ends.
- **One button for Submit and Stop.** It keeps focus where it is when the
  status changes, which two buttons, one shown at a time, could not: the
  focused one would be removed. It is `type="submit"` while ready and
  `type="button"` while a reply is in progress, so a press of Stop never
  submits the form. Its name is the app's, by the status
  (`aria-label={status() === "ready" ? "Send" : "Stop"}`), since Menhir
  writes no text; a focused button whose name changes is read again by
  screen readers that follow the focused element's name. **It is never
  `disabled`**: a disabled focused button loses focus to the body (focus
  fixup), and an empty field after sending, or `stopping`, would do that to
  a person who just pressed it. It is `aria-disabled="true"` instead, with
  `data-disabled`, and a press then does nothing (the click is cancelled, so
  the form is not submitted). The `submit` event checks again, so an
  implicit submission from another control in the form, or the app's own
  submit button, sends nothing while the field is empty or a reply is in
  progress.
- **What a screen reader is told.** Nothing is announced by Menhir: no live
  region for a reply that starts or stops, since the app's messages are the
  live region where the reply appears, and Submit's name, read as it
  changes on the focused button, says which it does now. A recalled prompt
  is the field's new value; it is not announced either, since a live region
  would read the prompt a second time to a screen reader that reads a
  changed value.
- **History** (decided before #350): `history` is the app's list of earlier
  prompts, newest last. Up recalls the one before when the field is empty,
  or when the caret is at the very start of a recalled prompt not yet
  edited; Down goes forward when the caret is at the very end of a recalled
  prompt not yet edited, and past the newest brings back the draft, which
  is an empty field, since recalling starts only from one. Anywhere else,
  and with Shift, Alt, Ctrl or Meta, or while an input method composes, Up
  and Down move the caret as the browser does, so in multi-line text Up
  reaches the start before it recalls anything. A recalled prompt is "not
  yet edited" while the field holds it as recalled: an edit, a
  value the app sets, a reset or sending leaves the history.
- **Editing a recalled prompt makes it the draft**, and the edits are kept:
  a draft with text is never recalled over, so they cannot be lost on a
  round trip through Up and Down, and sending it sends the edited text.
- **The caret goes to the end on recall**, where a person keeps typing, and
  where Down goes forward again at once. Setting a textarea's `value` puts
  it there, so no selection is written. A second Up on a recalled prompt
  first takes the caret to its start, as the browser moves it from the
  first line (Chromium moves it to the start), and the next Up recalls the
  one before: stepping back is two presses a prompt, the cost of keeping
  the caret where typing goes.
- **Speech is a part, and its recognition is the app's** (decided before
  #350). `PromptInput.Speech` is a toggle button with `aria-pressed`, a
  controlled `active` and `onActiveChange(active)`. It is disabled while a
  reply is in progress, as Submit is: `aria-disabled`, not `disabled`, so a
  person who pressed it to stop dictating, which sent a spoken turn, keeps
  focus on it. What speech does is the app's: text dictated into the field
  through the controlled `value`, or a spoken turn sent as a message of its
  own. There is no `defaultActive`: recognition ends by itself, on silence
  or an error, and only the app hears it end.
- **`active` alone is Speech's state.** "Starting" and "transcribing", as an
  app with server-side transcription has, are the app's: it sets `disabled`
  or `aria-busy` on the part, and a `data-*` attribute of its own, which
  pass through. **Its data attributes are a toggle button's**,
  `data-pressed` and `data-unpressed`, as Toggle's: `data-active` is the
  active item of a list (PLAN.md section 8, "`data-*` attributes").
- **Status data attributes on every part**: `data-ready`,
  `data-streaming` or `data-stopping`, as Avatar puts its loading status on
  each of its parts, so a part is styled by the status without a selector
  through the Root.

## Test list

Every test fails if Solid reports a dev diagnostic while it runs
(`createRenderer`), and `describeConformance` checks each part against the
part conventions. No WAI-ARIA pattern covers the whole; the cases marked
"A" are the button pattern's for Speech. Focus, caret and layout cases,
and the arrow keys sent as real key presses, run in Chromium only; the
composition cases fire the events an input method sends, so they run in
jsdom and in Chromium.

`root/PromptInputRoot.test.tsx`

- Renders a `<form>` with no role or name of its own, and `data-ready`
- `aria-label` on the Root makes it a `form` landmark
- Each status sets exactly one of `data-ready`, `data-streaming` and `data-stopping` on every part
- Uncontrolled: shows `defaultValue`; an edit calls `onValueChange` with the text, `input-change` and the `input` event
- Controlled: shows `value` and follows the app's changes; a declined edit is undone
- Throws a descriptive error for a part outside the Root

`textarea/PromptInputTextarea.test.tsx`

- Renders a `<textarea>` with the textbox role, `rows="1"` and `field-sizing: content`; the consumer's `rows` and `style` win
- Enter sends: `onSubmit` is called with `{ text }`, the text as written, not trimmed
- Enter sends through `requestSubmit()`, so the form's `submit` event fires with the form's validation
- Enter inserts no new line; Shift+Enter inserts one and sends nothing
- Ctrl+Enter and Meta+Enter send
- Enter on an empty field, or one of only spaces and new lines, sends nothing
- Enter while an input method composes (`isComposing`) sends nothing and is not cancelled
- The Enter that ends a composition after `compositionend` (`keyCode` 229) sends nothing
- Sending empties the field, with `submit` and the `submit` event; controlled, `onValueChange("")` is asked
- A rejected submit brings the text back with `submit-error`; text written since is kept
- A submit that throws brings the text back with `submit-error`
- A submit that resolves keeps the field empty
- Where `field-sizing` is not supported (stubbed), the height follows the text's `scrollHeight` (Chromium)
- `field-sizing: content` grows the field with its text up to the app's `max-height`, then it scrolls (Chromium)

`submit/PromptInputSubmit.test.tsx`

- Renders a `<button type="submit">` while ready
- A press sends the prompt (by pointer), and the field is emptied
- `aria-disabled="true"` and `data-disabled` while the field is empty or only whitespace; a press then sends nothing
- While streaming: `type="button"`, not disabled; a press calls `onStop` and does not submit the form
- While streaming, Enter in the field sends nothing and inserts no new line, and the field stays editable
- While stopping: `aria-disabled="true"`; a press calls nothing
- Keeps focus through each status change, ready to streaming to stopping to ready with an empty field (Chromium)
- Never has the `disabled` attribute, in any state
- The form's `submit` from another submitter sends nothing while a reply is in progress or the field is empty

`speech/PromptInputSpeech.test.tsx`

- A: renders a `<button type="button" aria-pressed="false">` with `data-unpressed`; `active` gives `aria-pressed="true"` and `data-pressed`
- A: a press, Enter and Space call `onActiveChange` with the opposite of `active`
- Controlled: stays as `active` says until the app changes it
- While streaming or stopping: `aria-disabled="true"` and `data-disabled`, a press calls nothing, and it keeps focus as the status changes (Chromium)
- The consumer's `disabled` disables it natively, with `data-disabled`

`PromptInput.history.test.tsx`

- Up in an empty field recalls the newest prompt, with `arrow-key` and the key event, the caret at the end, and cancels the key
- Up with no history, or with text in a draft, does nothing and is not cancelled
- Up with the caret at the very start of a recalled prompt not yet edited recalls the one before; at the oldest it does nothing
- Up on a recalled prompt with the caret elsewhere moves the caret, as the browser does: at its start, the next Up recalls (Chromium)
- In a multi-line recalled prompt, Up moves through its lines before it recalls (Chromium)
- Down with the caret at the very end of a recalled prompt goes forward; past the newest it brings back the empty draft
- Down with the caret elsewhere, or in a draft, moves the caret and recalls nothing
- Up and Down with Shift, Alt, Ctrl or Meta, or while an input method composes, recall nothing
- Editing a recalled prompt makes it the draft: Up at its start recalls nothing, and Enter sends the edited text
- A value the app sets while a prompt is recalled leaves the history
- Sending a recalled prompt sends it and leaves the history: Up recalls the newest again
- Controlled: a recall asks `onValueChange`, and shows only if the app takes it

`PromptInput.form.test.tsx`

- With a `name` on the Textarea, the form's data has the text under it while it is written
- The form's validation runs before sending: an invalid control in the form blocks `onSubmit`, focuses it and keeps the text
- `required` on the Textarea: an empty field never reaches validation, since Submit and Enter do nothing
- A reset puts the text back to `defaultValue` with `reset`, and leaves a recalled prompt
- A reset of a controlled Root asks `onValueChange` with `defaultValue`; declined, the field keeps `value`
- The Root cancels the native submission: the page does not navigate

`test/prompt-input/PromptInput.hydrate.test.tsx`

- The server HTML: the textarea with the text, with `defaultValue` and with none; Submit `aria-disabled` without text and not with it; `data-ready` on every part
- Hydration adopts the server's elements without warnings; then typing, sending by Enter, and recalling the sent prompt by Up work

`test/bundle-size/pairSize.test.ts`

- Input and Prompt Input together cost no more than Input alone plus the margin in `simpleBaseMargins`

## Left out

| Case                                                                      | Reason                                                                                                           |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Attachments                                                               | #351, in this entry point                                                                                        |
| Mentions, slash commands, a token counter                                 | Left out unless asked (#350)                                                                                     |
| A model or effort picker as a part                                        | Menu or Select in the Root; the docs page shows one                                                              |
| A Toolbar, footer or Stop part                                            | Markup, and one button ("Decisions")                                                                             |
| A pending state while `onSubmit`'s Promise is pending                     | The app's `status` ("Decisions")                                                                                 |
| The submit event, or its submitter, passed to `onSubmit`                  | Not asked for; a details argument can be added later without breaking anything                                   |
| A recalled prompt's edits kept per entry, as a shell keeps them           | An edited prompt is the draft ("Decisions"), so one set of edits is kept, and the list stays the app's           |
| Announcing a reply, a stop or a recall                                    | "What a screen reader is told"                                                                                   |
| A fallback that follows a change of width where `field-sizing` is missing | It would need a `ResizeObserver`; the next edit resizes the field                                                |
| A real input method in the tests                                          | No test runner drives one; the tests fire the keys and events an input method sends, as Input's do               |
| The keys a screen reader sends in browse mode                             | A screen reader passes the keys to a focused textarea in its focus mode                                          |
| Firefox and WebKit                                                        | Tests run in Chromium (PLAN.md section 5); WebKit's Enter after `compositionend` is tested by the event it sends |

## Browsers, input methods and screen readers

Tried in Chromium (Playwright's headless build, through the test suite),
with its keys sent as real key presses for the caret, focus and layout
cases. An input method was not driven: the composition cases fire the
events one sends, `isComposing` and WebKit's `keyCode` 229 after
`compositionend`. VoiceOver with Chrome on macOS is to be tried by hand,
with the checks listed in #354:

- [ ] VoiceOver with Chrome on macOS: not yet tried. Whether a reply's
      start and stop, Submit's changed name and a recalled prompt are read
      is unverified ("What a screen reader is told").

## Size

Measured as `test/bundle-size` measures an entry point: an app that uses
every part, Rolldown, minified, gzipped, Solid left out.

| Measured on 2026-12-10                                    | Size    | Budget |
| --------------------------------------------------------- | ------- | ------ |
| `menhir/prompt-input`                                     | 2,301 B | 2.5 kB |
| Input alone, as `pairSize.test.ts` measures it            | 1,007 B |        |
| Input and Prompt Input together                           | 2,324 B |        |
| The difference, against a margin of 1,600 B (`layers.ts`) | 1,317 B |        |

Input's code did not change, and an app with both pays for it once. Prompt
Input's own code is the Root's submit, clear and history, the Textarea's
keys and `field-sizing` fallback, Submit's states, and Speech, which reuses
`core`'s toggle button.

No library in the comparison on the docs site has a prompt input
(`test/bundle-size/comparison.ts`), so its row there is Menhir's alone.
