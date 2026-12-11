import { afterEach, describe, expect, test, vi } from "vitest";

import { hydrate, renderOnServer } from "./hydrate";
import MismatchFixture from "./MismatchFixture";

describe("hydrate", () => {
  afterEach(() => vi.restoreAllMocks());

  test("rejects when the client's render does not match the server's HTML", async () => {
    const container = await renderOnServer("/test/MismatchFixture.tsx");
    // Solid's report still reaches the console; keep it out of the output.
    vi.spyOn(console, "warn").mockImplementation(() => {});

    await expect(hydrate(() => <MismatchFixture />, container)).rejects.toThrow(
      /Hydration reported:\nconsole\.warn: Hydration tag mismatch/,
    );
  });
});
