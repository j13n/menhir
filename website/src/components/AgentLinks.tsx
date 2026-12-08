import { Link } from "@solidjs/meta";
import { Tooltip } from "menhir/tooltip";

import CopyButton from "./CopyButton";
import SiteTooltip from "./SiteTooltip";

/** The look of the page's links for agents, beside the heading. */
const agentLinkClass =
  "rounded-sm text-stone-500 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-400 dark:hover:text-white";

/**
 * A page's heading, and beside it the links for agents: a button that
 * copies a prompt naming the page's Markdown version, and a link to it. The
 * page's head also links the Markdown as its alternate.
 */
export default function AgentLinks(props: {
  title: string;
  /** The page's Markdown version, such as `/docs/components/switch.md`. */
  markdownPath: string;
  /** The prompt, given the Markdown's full URL. */
  prompt: (markdownUrl: string) => string;
  /** What the prompt asks the agent to do, in the button's tooltip. */
  promptDescription: string;
}) {
  return (
    <>
      <Link rel="alternate" type="text/markdown" href={props.markdownPath} />
      <div class="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 class="m-0">{props.title}</h1>
        <div class="flex items-baseline gap-4 text-sm">
          <Tooltip.Root>
            <CopyButton
              getText={() =>
                props.prompt(`${location.origin}${props.markdownPath}`)
              }
              label="Copy prompt"
              class={agentLinkClass}
              render={(p) => <Tooltip.Trigger {...p} />}
            />
            <SiteTooltip>{props.promptDescription}</SiteTooltip>
          </Tooltip.Root>
          <Tooltip.Root>
            {/* target opts the link out of the router: it is a file, not a
                page. type, which the Trigger sets to "button", is the
                file's media type on a link. */}
            <Tooltip.Trigger
              render={(p) => (
                <a
                  {...p}
                  type="text/markdown"
                  href={props.markdownPath}
                  target="_self"
                />
              )}
              class={`no-underline ${agentLinkClass}`}
            >
              View as Markdown
            </Tooltip.Trigger>
            <SiteTooltip>This page as Markdown, for agents</SiteTooltip>
          </Tooltip.Root>
        </div>
      </div>
    </>
  );
}
