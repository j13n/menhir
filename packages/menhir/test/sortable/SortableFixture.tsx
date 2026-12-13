// Rendered on the server and hydrated in the test, so both sides get the
// same tree.
import { Steps } from "./Steps.tsx";

export default function SortableFixture() {
  return (
    <Steps
      disabledItems={["C"]}
      content={(value) => value}
      instructions="Press to pick up."
    />
  );
}
