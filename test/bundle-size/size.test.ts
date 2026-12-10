// Runs `size-limit --json`, the report the docs site's sizes are generated
// from (#38), and checks it.
// `pnpm test` builds menhir first, so the sizes are of the current source.
import { beforeAll, describe, expect, it } from "vitest";

import { entryPoints } from "./entryPoints.ts";
import { optionalParts, partsOf } from "./optionalParts.ts";
import { runSizeLimit, type SizeLimitResult } from "./runSizeLimit.ts";

describe("size-limit", () => {
  let results: SizeLimitResult[];

  beforeAll(() => {
    results = runSizeLimit();
  });

  it("has one budget per entry point of menhir, and one per entry point's optional parts", () => {
    expect(results.map((result) => result.name).sort()).toEqual(
      [
        ...entryPoints,
        ...Object.values(optionalParts).map((parts) => parts.check),
      ].sort(),
    );
  });

  it("names only parts its entry point has as optional", () => {
    for (const [entryPoint, { parts }] of Object.entries(optionalParts)) {
      expect(partsOf(entryPoint)).toEqual(expect.arrayContaining(parts));
    }
  });

  it("measures an entry point with optional parts as less than every part", () => {
    const size = (name: string) =>
      results.find((result) => result.name === name)!.size;
    for (const [entryPoint, { check }] of Object.entries(optionalParts)) {
      expect(size(entryPoint)).toBeLessThan(size(check));
    }
  });

  it("reports each entry point's size in bytes, within its budget", () => {
    for (const result of results) {
      expect(result).toEqual({
        name: result.name,
        size: expect.any(Number),
        sizeLimit: expect.any(Number),
        passed: true,
      });
      expect(result.size).toBeGreaterThan(0);
    }
  });
});
