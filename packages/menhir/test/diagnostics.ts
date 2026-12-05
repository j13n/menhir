import { captureArtifact } from "@solidjs/diagnostics";
import type {
  AttributionOptions,
  DiagnosticsArtifact,
} from "@solidjs/diagnostics";

/**
 * Attribution, which follows each re-run to its cause, with every check but
 * HOT_SCOPE_TIME. That one times a scope against an 8ms budget in wall-clock
 * time, which a busy CI runner exceeds for a re-run that takes a fraction of
 * a millisecond on its own. The checks that count runs stay on. Pass it as
 * `captureArtifact`'s `attribution`.
 */
export const untimedAttribution = {
  hotTime: false,
} as const satisfies AttributionOptions;

/**
 * Starts recording Solid's dev diagnostics, such as a reactive read at the
 * top of a component body, until `stop` is called. `captureArtifact` takes
 * the scenario as a function; here the scenario is a promise that `stop`
 * resolves, so the recording can span a whole test, hooks included.
 */
export function captureDiagnostics(): { stop(): Promise<DiagnosticsArtifact> } {
  let finish!: () => void;
  const done = new Promise<void>((resolve) => (finish = resolve));
  // Diagnostics only: attribution records every computation's re-runs,
  // which no check here reads.
  const capture = captureArtifact(() => done, { attribution: false });
  return {
    async stop() {
      finish();
      return (await capture).artifact;
    },
  };
}
