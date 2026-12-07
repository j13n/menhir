import { createMemo } from "solid-js";

import { type LookName, looks } from "../looks";
import { lookComponents, lookPath } from "../looks/components";
import { LinkList } from "./DocsSidebar";

/**
 * The navigation beside a look's pages: the look's page, then each of its
 * components, from `src/looks/components.ts`. The router marks the link to
 * the current page with `aria-current="page"`.
 */
export default function LookSidebar(props: { look: LookName }) {
  const look = createMemo(() =>
    looks.find((entry) => entry.name === props.look)!,
  );
  const headingId = () => `look-sidebar-${props.look}-components`;
  return (
    <nav
      aria-label={`${look().label} look`}
      class="flex flex-col gap-6 text-sm"
    >
      <LinkList
        links={[
          { href: lookPath(look().name), title: `The ${look().label} look` },
        ]}
      />
      <div>
        <h2
          id={headingId()}
          class="m-0 mb-2 px-3 text-xs font-semibold tracking-wide text-stone-500 uppercase dark:text-stone-400"
        >
          Components
        </h2>
        <LinkList
          labelledBy={headingId()}
          links={lookComponents[look().name].map((component) => ({
            href: lookPath(look().name, component.slug),
            title: component.name,
          }))}
        />
      </div>
    </nav>
  );
}
