import { OTPField, useOTPFieldContext } from "@kobalte/core/otp-field";
import { Show } from "solid-js";

// The field is one transparent input laid over the slots' box; what it
// holds is drawn by the page from the context, one slot per character. The
// box is positioned, so the input covers the slots and not the label.
function Slot(props: { index: number }) {
  const context = useOTPFieldContext();
  const char = () => context.value()[props.index];
  const active = () => context.activeSlots().includes(props.index);
  return (
    <div class="otp-slot" data-active={active() ? "" : undefined}>
      {char()}
      <Show when={active() && context.isInserting()}>
        <div class="otp-caret" />
      </Show>
    </div>
  );
}

export default function OtpFieldDemo() {
  return (
    <OTPField maxLength={6} class="stack">
      <OTPField.Label>Verification code</OTPField.Label>
      <div class="row otp">
        <OTPField.Input />
        <Slot index={0} />
        <Slot index={1} />
        <Slot index={2} />
        <Slot index={3} />
        <Slot index={4} />
        <Slot index={5} />
      </div>
    </OTPField>
  );
}
