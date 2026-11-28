import "virtual:highlight-theme.css";
import { For } from "solid-js";

import type { Highlighted } from "../highlight";
import SiteScrollArea from "./SiteScrollArea";

/**
 * Highlighted code, from a tag of src/highlight.ts or a `?highlight` import:
 * each token a span with the classes `virtual:highlight-theme.css` colours.
 * A line wider than the block scrolls sideways in a Scroll Area whose
 * scroller is the `<pre>`.
 */
export default function CodeBlock(props: {
  code: Highlighted;
  /** The scroller's name; "Code" by default. */
  label?: string;
  /** Classes for the outer box, in place of its margin, `my-3`. */
  class?: string;
}) {
  return (
    <SiteScrollArea
      label={props.label ?? "Code"}
      class={props.class ?? "my-3"}
      render={(p) => <pre {...p} data-language={props.code.lang} />}
      viewportClass="th-code m-0"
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
  );
}
