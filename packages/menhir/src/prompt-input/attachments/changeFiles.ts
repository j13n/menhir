import type {
  PromptInputFileRejection,
  PromptInputFilesChangeDetails,
  PromptInputRootContextValue,
} from "../root/PromptInputRootContext.ts";

/**
 * Whether `accept`, as a file input's (the HTML standard's File Upload
 * state), takes `file`: tokens separated by commas, each a MIME type,
 * `type/*` or an extension starting with `.`, compared case ignored. No
 * `accept` takes every file.
 */
function accepts(file: File, accept: string | undefined): boolean {
  if (!accept?.trim()) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.split(",").some((token) => {
    token = token.trim().toLowerCase();
    return token[0] === "."
      ? name.endsWith(token)
      : token.endsWith("/*")
        ? type.startsWith(token.slice(0, -1))
        : type === token;
  });
}

/**
 * Attaches the `files` of one pick, paste or drop that the Root's limits
 * take, after those already attached; calls `onFileReject` for each of the
 * others, and announces the batch as one change.
 */
export function addFiles(
  context: PromptInputRootContextValue,
  files: Iterable<File>,
  details: PromptInputFilesChangeDetails,
): void {
  const root = context.root;
  const current = context.requestedFiles();
  const added: File[] = [];
  const rejected: PromptInputFileRejection[] = [];
  for (const file of files) {
    const reason = !accepts(file, root.accept)
      ? "accept"
      : file.size > (root.maxSize ?? Infinity)
        ? "max-size"
        : current.length + added.length >= (root.maxFiles ?? Infinity)
          ? "max-files"
          : undefined;
    if (reason) {
      rejected.push({ file, reason });
      root.onFileReject?.(file, { reason, event: details.event });
    } else {
      added.push(file);
    }
  }
  if (added.length) context.setFiles([...current, ...added], details);
  if (added.length || rejected.length)
    context.announce?.({ added, removed: [], rejected });
}

/** Removes `file`, and announces it. */
export function removeFile(
  context: PromptInputRootContextValue,
  file: File,
  event: Event,
): void {
  context.setFiles(
    context.requestedFiles().filter((other) => other !== file),
    { reason: "remove-press", event },
  );
  context.announce?.({ added: [], removed: [file], rejected: [] });
}
