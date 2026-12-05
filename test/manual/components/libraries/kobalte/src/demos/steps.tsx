import { Steps } from "@kobalte/core/steps";

export default function StepsDemo() {
  return (
    <Steps count={3} class="stack">
      <Steps.List class="row">
        <Steps.Item index={0} class="row">
          <Steps.Trigger>
            <Steps.Indicator class="step-indicator">1</Steps.Indicator>
            Account
          </Steps.Trigger>
          <Steps.Separator class="step-separator" />
        </Steps.Item>
        <Steps.Item index={1} class="row">
          <Steps.Trigger>
            <Steps.Indicator class="step-indicator">2</Steps.Indicator>
            Address
          </Steps.Trigger>
          <Steps.Separator class="step-separator" />
        </Steps.Item>
        <Steps.Item index={2} class="row">
          <Steps.Trigger>
            <Steps.Indicator class="step-indicator">3</Steps.Indicator>
            Payment
          </Steps.Trigger>
        </Steps.Item>
      </Steps.List>
      <Steps.Content index={0}>
        Change your name and email address here.
      </Steps.Content>
      <Steps.Content index={1}>Enter your street and city here.</Steps.Content>
      <Steps.Content index={2}>Choose how to pay here.</Steps.Content>
      <Steps.CompletedContent>All steps are done.</Steps.CompletedContent>
      <div class="row">
        <Steps.PrevTrigger>Back</Steps.PrevTrigger>
        <Steps.NextTrigger>Next</Steps.NextTrigger>
      </div>
    </Steps>
  );
}
