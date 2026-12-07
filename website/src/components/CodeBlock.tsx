import "virtual:highlight-theme.css";
import { For } from "solid-js";

import type { Highlighted } from "../highlight";
import CopyButton from "./CopyButton";
import SiteScrollArea from "./SiteScrollArea";

/**
 * The code's text. As `codeOf` in src/highlight.ts, which a page cannot
 * import without the highlighter.
 */
const textOf = (code: Highlighted) =>
  code.tokens
    .map((token) => (typeof token === "string" ? token : token[1]))
    .join("");

/**
 * Highlighted code, from a tag of src/highlight.ts or a `?highlight` import:
 * each token a span with the classes `virtual:highlight-theme.css` colours.
 * A line wider than the block scrolls sideways in a Scroll Area whose
 * scroller is the `<pre>`. A button in its corner copies the code, on a
 * background of its own, since a long first line runs under it.
 */
export default function CodeBlock(props: {
  code: Highlighted;
  /** The scroller's name; "Code" by default. */
  label?: string;
  /** Classes for the outer box, in place of its margin, `my-3`. */
  class?: string;
}) {
  return (
    <div class={["relative", props.class ?? "my-3"]}>
      <SiteScrollArea
        label={props.label ?? "Code"}
        class="m-0"
        render={(p) => <pre {...p} data-language={props.code.lang} />}
        viewportClass="th-code m-0 pr-16"
        contentRender={(p) => <code {...p} />}
        contentClass="block"
      >
        <For each={props.code.tokens}>
          {(token) =>
            typeof token === "string" ? (
              token
            ) : (
              <span class={`th-token th-${token[0]}`}>{token[1]}</span>
            )
          }
        </For>
      </SiteScrollArea>
      <CopyButton
        getText={() => textOf(props.code)}
        label="Copy"
        aria-label={`Copy ${props.label ?? "code"}`}
        class="absolute top-2 right-2 rounded border border-stone-300 bg-stone-50 px-2 py-1 font-sans text-xs text-stone-600 hover:bg-stone-200 focus-visible:outline-2 focus-visible:outline-stone-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
      />
    </div>
  );
}
