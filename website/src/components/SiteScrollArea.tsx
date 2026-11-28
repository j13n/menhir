import type { JSX } from "@solidjs/web";
import { ScrollArea } from "menhir/scroll-area";
import type { ComponentProps } from "solid-js";

type RenderProp = ComponentProps<typeof ScrollArea.Viewport>["render"];

const viewport =
  "overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500";
const scrollbar = "absolute inset-x-1 bottom-0 h-2";
// 4px tall inside the 8px bar, so the bar is an easier target than the
// thumb looks; at least 2rem long, placed from the inline start, so it
// mirrors right to left.
const thumb =
  "absolute inset-y-0.5 start-[calc((100%-max(var(--thumb-size),2rem))*var(--thumb-position))] w-[max(var(--thumb-size),2rem)] rounded-full bg-stone-400/70 hover:bg-stone-500 active:bg-stone-500 dark:bg-stone-600/70 dark:hover:bg-stone-500 dark:active:bg-stone-500";

/**
 * The site's sideways scroller, for something that can be wider than a
 * phone: a Scroll Area with a thin thumb along the bottom edge, inside the
 * content's bottom padding. Scroll Area renders the thumb only while the
 * content overflows, and makes the scroller a tab stop only then, so where
 * the content fits it takes no room and no focus.
 *
 * The scroller is a named group, not Scroll Area's region: a named region
 * is a landmark, and a page has many of these.
 */
export default function SiteScrollArea(props: {
  /** The scroller's name, unless `labelledBy` points at what names it. */
  label?: string;
  labelledBy?: string;
  /** Classes for the outer box, such as its margin. */
  class?: string;
  /** Renders the scroller, a `<div>` by default, with your own element. */
  render?: RenderProp;
  viewportClass?: string;
  /** Renders the content inside the scroller, a `<div>` by default. */
  contentRender?: RenderProp;
  contentClass?: string;
  children: JSX.Element;
}) {
  return (
    <ScrollArea.Root class={["relative", props.class]}>
      <ScrollArea.Viewport
        render={props.render}
        role="group"
        aria-label={props.label}
        aria-labelledby={props.labelledBy}
        class={[viewport, props.viewportClass]}
      >
        <ScrollArea.Content
          render={props.contentRender}
          class={props.contentClass}
        >
          {props.children}
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar orientation="horizontal" class={scrollbar}>
        <ScrollArea.Thumb class={thumb} />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
