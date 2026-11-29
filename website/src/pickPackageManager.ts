import { fireEvent, within } from "@solidjs/testing-library";
import { flush } from "solid-js";

/**
 * For tests: picks `manager` in an InstallCommand's package manager Select,
 * from its list left closed.
 */
export async function pickPackageManager(
  trigger: HTMLElement,
  manager: string,
) {
  const list = document.getElementById(trigger.getAttribute("aria-controls")!)!;
  fireEvent.click(
    within(list).getByRole("option", { name: manager, hidden: true }),
  );
  // The Select changes once the click has gone through its hidden input.
  await Promise.resolve();
  flush();
}
