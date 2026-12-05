import { Dialog } from "@kobalte/core/dialog";
import { render } from "@solidjs/web";
import { For, Show } from "solid-js";

import {
  lines,
  long,
  paragraphs,
  rowsAfter,
  rowsBefore,
  startStatus,
} from "../shared/status.ts";
import "../shared/page.css";

function Page() {
  return (
    <>
      <h1>Kobalte Dialog</h1>
      <p>Scroll down to the trigger, below row 12.</p>
      <For each={rowsBefore}>{(row) => <div class="row">{row}</div>}</For>
      <Dialog>
        <Dialog.Trigger>Dialog trigger</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay class="backdrop" />
          <Dialog.Content class="popup">
            <Dialog.Title>Kobalte Dialog</Dialog.Title>
            <p>Plain text to drag on.</p>
            <input placeholder="Focus me for the keyboard" />
            <div class="area">
              <For each={lines}>{(line) => <p>{line}</p>}</For>
            </div>
            <Show when={long}>
              <For each={paragraphs}>{(p) => <p>{p}</p>}</For>
            </Show>
            <Dialog.CloseButton>Close Dialog</Dialog.CloseButton>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
      <For each={rowsAfter}>{(row) => <div class="row">{row}</div>}</For>
    </>
  );
}

render(() => <Page />, document.getElementById("root")!);
// Links on the bar go to the library pages on the other server.
startStatus("Kobalte", `http://${location.hostname}:5181`);
