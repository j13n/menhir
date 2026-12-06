// A Select with several hundred items opens and moves without a pause
// (#102). The times measured are recorded in ./README.md, "Performance".
// Chromium only: jsdom has no layout to pay for.
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, fireEvent, isJSDOM } from "#test-utils";

import { Fruit } from "../../test/select/Fruit.tsx";
import {
  active,
  popup,
  selected,
  shown,
  trigger,
} from "../../test/select/queries.ts";
import { Select } from "./index.ts";

const count = 500;
// Three frames at 60 Hz, in milliseconds: below what reads as a pause, and
// several times what was measured, so a slow machine does not fail it.
const budget = 50;
// Each step is timed once a round, and its fastest time is held to the
// budget: a busy machine only ever adds time, so one slow round is noise,
// while a real regression is slow in every round (#323).
const rounds = 5;

/**
 * The time a key takes: its handler, the flush after it (`fireEvent`), the
 * updates the part defers (`onFlush`), and the layout they cause.
 */
async function timed(key: string, init: KeyboardEventInit = {}) {
  const start = performance.now();
  fireEvent.keyDown(trigger(), { key, ...init });
  await afterFlush();
  // The list's own microtask, which scrolls the active item into view.
  await Promise.resolve();
  popup().getBoundingClientRect();
  return performance.now() - start;
}

describe.skipIf(isJSDOM)(`<Select /> with ${count} items`, () => {
  const { render } = createRenderer();
  afterEach(() => vi.restoreAllMocks());

  it("opens on the selected item, moves and types, each without a pause", async () => {
    const initial = `item-${count - 100}`;
    const [value, setValue] = createSignal<string | null>(initial);
    await render(() => (
      <Fruit
        value={value()}
        onValueChange={(next) => setValue(next)}
        popup={{
          style: {
            "max-height": "var(--available-height)",
            "overflow-y": "auto",
          },
        }}
      >
        {Array.from({ length: count }, (_, index) => (
          <Select.Item value={`item-${index}`}>Item {index}</Select.Item>
        ))}
      </Fruit>
    ));
    trigger().focus();

    const times: Record<string, number[]> = {};
    const time = async (step: string, key: string) => {
      (times[step] ??= []).push(await timed(key));
    };
    for (let round = 0; round < rounds; round++) {
      // The last round selected item 11: each round opens on item 400.
      setValue(initial);
      flush();
      await time("open", "Enter");
      expect(shown()).toBe(true);
      expect(active()).toBe(`Item ${count - 100}`);
      await time("down", "ArrowDown");
      expect(active()).toBe(`Item ${count - 99}`);
      await time("end", "End");
      expect(active()).toBe(`Item ${count - 1}`);
      await time("home", "Home");
      expect(active()).toBe("Item 0");
      await time("pageDown", "PageDown");
      expect(active()).toBe("Item 10");
      // Closing clears the typed string, so each round types afresh.
      await time("type", "i");
      expect(active()).toBe("Item 11");
      await time("select", "Enter");
      expect(shown()).toBe(false);
      expect(selected()).toEqual(["Item 11"]);
    }

    const report = Object.entries(times)
      .map(([step, all]) => `${step} ${all.map((t) => t.toFixed(1)).join("/")}`)
      .join(", ");
    for (const [step, all] of Object.entries(times))
      expect(Math.min(...all), `${step}, in ms: ${report}`).toBeLessThan(
        budget,
      );
  });
});
