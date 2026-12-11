import { NavigationMenu } from "menhir/navigation-menu";
import { Tooltip } from "menhir/tooltip";
import { For } from "solid-js";

import ColorSchemeToggle from "../examples/color-scheme/tailwind/ColorSchemeToggle";
import { type LookName, looks } from "../looks";
import { lookComponents, lookPath } from "../looks/components";
import { repositoryUrl } from "../site";
import SiteTooltip from "./SiteTooltip";

const link =
  "text-sm font-medium text-stone-700 no-underline hover:text-stone-950 dark:text-stone-300 dark:hover:text-white";
const iconButton =
  "inline-flex size-9 items-center justify-center rounded-md text-stone-700 hover:bg-stone-200/60 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:text-stone-300 dark:hover:bg-stone-900 dark:hover:text-white";

/** The looks that have components, and so a section of the site. */
const shownLooks = looks.filter((look) => lookComponents[look.name].length > 0);

/** What each look is, in the Looks menu. */
const lookBlurbs: Record<LookName, string> = {
  shadcn: "shadcn/ui's default theme, in Tailwind CSS v4.",
  bootstrap: "Bootstrap 5.3's default theme, in CSS modules.",
};

/**
 * A look's switch, drawn in its tokens: a picture, since a link holds
 * nothing interactive.
 */
function LookSwatch(props: { look: LookName }) {
  return (
    <span
      data-look={props.look}
      aria-hidden="true"
      class="mt-0.5 flex shrink-0 rounded-md bg-transparent! p-0"
    >
      {props.look === "shadcn" ? (
        <span class="inline-flex h-[1.15rem] w-8 items-center rounded-full bg-primary">
          <span class="block size-4 translate-x-[calc(100%-2px)] rounded-full bg-background dark:bg-primary-foreground" />
        </span>
      ) : (
        <span class="inline-flex h-4 w-8 items-center justify-end rounded-full bg-(--bs-primary) px-0.5">
          <span class="block size-3 rounded-full bg-(--bs-white)" />
        </span>
      )}
    </span>
  );
}

/**
 * The site header: the name, home, the sections of the site, with the looks
 * in a Navigation Menu, a link to the GitHub repository, and the color
 * scheme toggle, which is the Color Scheme page's example.
 */
export default function NavBar() {
  return (
    <header class="px-6 py-4">
      {/* On a phone the sections wrap to a second row, below the name and
          the buttons: the wrapper of the sections and the buttons gives way
          (display: contents) so that the sections can be ordered last. */}
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-3">
        <a
          class="flex items-center gap-2 text-lg font-semibold text-stone-900 no-underline dark:text-stone-100"
          href="/"
        >
          {/* The stone from public/favicon.svg, inline so it follows the
              site's theme rather than the system's. */}
          <svg class="size-6" viewBox="0 0 32 32" aria-hidden="true">
            <path
              class="fill-stone-600 dark:fill-stone-400"
              d="M6.5 31 7.8 17.5c.3-3.6 1.4-7 3.6-10.1L15.6 2c.9-1.1 2.4-1.2 3.4-.2l4.4 4.6c1.3 1.4 1.9 3.3 1.9 5.2L25.8 31Z"
            />
            <path
              class="fill-stone-400 dark:fill-stone-200"
              d="M6.5 31 7.8 17.5c.3-3.6 1.4-7 3.6-10.1L15.6 2c.9-1.1 2.4-1.2 3.4-.2-1.8 2.6-2.7 6-3 10L15.2 31Z"
            />
          </svg>
          Menhir
        </a>
        <div class="flex items-center gap-4 max-sm:contents">
          <NavigationMenu.Root
            aria-label="Site"
            class="max-sm:relative max-sm:order-last max-sm:basis-full"
          >
            <ul class="m-0 flex list-none items-center gap-6 p-0">
              <li>
                <NavigationMenu.Link class={link} href="/docs/getting-started">
                  Docs
                </NavigationMenu.Link>
              </li>
              <li>
                <NavigationMenu.Link class={link} href="/docs/components">
                  Components
                </NavigationMenu.Link>
              </li>
              <NavigationMenu.Item class="sm:relative">
                <NavigationMenu.Trigger
                  class={`${link} group flex cursor-pointer items-center gap-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 data-open:text-stone-950 dark:data-open:text-white`}
                >
                  Looks
                  <svg
                    class="size-3 transition-transform group-data-open:rotate-180 motion-reduce:transition-none"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    aria-hidden="true"
                  >
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </NavigationMenu.Trigger>
                {/* In the page's flow, under its Item, fading in with
                    @starting-style. Tailwind's preflight hides [hidden]
                    with !important, so it closes at once. On a phone it
                    spans the row of sections instead, which a panel the
                    width of w-72, at the Item's end, would overrun. */}
                <NavigationMenu.Panel class="absolute top-[calc(100%+0.75rem)] right-0 z-20 w-72 max-sm:left-0 max-sm:w-auto rounded-lg border border-stone-200 bg-white p-2 shadow-lg transition-[opacity,translate] duration-150 motion-reduce:transition-none dark:border-stone-800 dark:bg-stone-900 starting:-translate-y-1 starting:opacity-0">
                  <ul class="m-0 grid list-none gap-0.5 p-0">
                    <For each={shownLooks}>
                      {(look) => (
                        <li>
                          <NavigationMenu.Link
                            href={lookPath(look.name)}
                            class="flex items-start gap-3 rounded-md p-2 text-sm text-stone-600 no-underline hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-stone-500 aria-[current=page]:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800 dark:aria-[current=page]:bg-stone-800"
                          >
                            <LookSwatch look={look.name} />
                            <span>
                              <span class="block font-medium text-stone-950 dark:text-white">
                                {look.label}
                              </span>
                              {lookBlurbs[look.name]}
                            </span>
                          </NavigationMenu.Link>
                        </li>
                      )}
                    </For>
                  </ul>
                </NavigationMenu.Panel>
              </NavigationMenu.Item>
            </ul>
          </NavigationMenu.Root>
          <div class="flex items-center gap-1">
            <Tooltip.Root>
              {/* The tooltip repeats the link's name for sighted users, so
                  it does not describe the link as well. type, which the
                  Trigger sets to "button", is a media type on a link. */}
              <Tooltip.Trigger
                render={(p) => (
                  <a
                    {...p}
                    type={undefined}
                    href={repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                )}
                aria-label="GitHub"
                aria-describedby={false}
                class={iconButton}
              >
                {/* The GitHub mark. */}
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 1C5.923 1 1 5.923 1 12c0 4.867 3.149 8.979 7.521 10.436.55.096.756-.233.756-.522 0-.262-.013-1.128-.013-2.049-2.764.509-3.479-.674-3.699-1.292-.124-.317-.66-1.293-1.127-1.554-.385-.207-.936-.715-.014-.729.866-.014 1.485.797 1.691 1.128.99 1.663 2.571 1.196 3.204.907.096-.715.385-1.196.701-1.471-2.448-.275-5.005-1.224-5.005-5.432 0-1.196.426-2.186 1.128-2.956-.111-.275-.496-1.402.11-2.915 0 0 .921-.288 3.024 1.128a10.193 10.193 0 0 1 2.75-.371c.936 0 1.871.123 2.75.371 2.104-1.43 3.025-1.128 3.025-1.128.605 1.513.221 2.64.111 2.915.701.77 1.127 1.747 1.127 2.956 0 4.222-2.571 5.157-5.019 5.432.399.344.743 1.004.743 2.035 0 1.471-.014 2.654-.014 3.025 0 .289.206.632.756.522C19.851 20.979 23 16.854 23 12c0-6.077-4.922-11-11-11Z" />
                </svg>
              </Tooltip.Trigger>
              <SiteTooltip side="bottom">GitHub</SiteTooltip>
            </Tooltip.Root>
            <ColorSchemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
