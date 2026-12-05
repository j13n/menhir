import type { AttributionOptions } from "@solidjs/diagnostics";

/**
 * For tests: `captureArtifact`'s attribution, which follows each re-run to
 * its cause, with every check but HOT_SCOPE_TIME. That one times a scope
 * against an 8ms budget in wall-clock time, which a busy CI runner exceeds
 * for a re-run that takes a fraction of a millisecond on its own (a Tab's
 * spread, 9.2ms on CI and 0.02ms locally). The checks that count runs stay
 * on.
 */
export const untimedAttribution = {
  hotTime: false,
} as const satisfies AttributionOptions;
