import type { JSX } from "@solidjs/web";
import { createMemo, For, Show } from "solid-js";

import { type LookName, looks } from "../looks";
import {
  lookComponents,
  lookMarkdownPath,
  lookPath,
  registryPath,
} from "../looks/components";
import {
  breadcrumbs,
  lookComponentDescription,
  lookComponentTitle,
} from "../pageHead";
import { siteUrl } from "../site";
import AgentLinks from "./AgentLinks";
import CodeBlock from "./CodeBlock";
import { type ExampleFile, LiveExample } from "./ComponentExample";
import InstallCommand from "./InstallCommand";
import PageHead from "./PageHead";
import Section from "./Section";

/** A file shown under a caption, its name. */
function FileBlock(props: { file: ExampleFile }) {
  return (
    <figure class="m-0 mt-4">
      <figcaption class="mb-1 font-mono text-xs text-stone-500 dark:text-stone-400">
        {props.file.name}
      </figcaption>
      <CodeBlock code={props.file.code} label={props.file.name} class="m-0" />
    </figure>
  );
}

/**
 * A look component's page, `/<look>/<slug>`: what it is, a live example,
 * the command that installs it with the shadcn CLI, its source to copy, and
 * the example's source, with the title, description and breadcrumbs of a
 * component page.
 */
export default function LookComponentPage(props: {
  look: LookName;
  slug: string;
  /** The live example, built on the component. */
  example: () => JSX.Element;
  /** The example's files, imported with `?highlight`: its TSX, then any stylesheet of its own. */
  usage: ExampleFile[];
  /** The component's files, imported with `?highlight`: its TSX, and a CSS module if it has one. */
  files: ExampleFile[];
}) {
  const look = createMemo(() =>
    looks.find((look) => look.name === props.look)!,
  );
  const component = createMemo(() =>
    lookComponents[props.look].find(
      (component) => component.slug === props.slug,
    )!,
  );
  return (
    <main>
      <PageHead
        title={lookComponentTitle(look().label, component().name)}
        description={lookComponentDescription(look().label, component().name)}
        structuredData={breadcrumbs([
          { name: `${look().label} look`, path: `/${look().name}` },
          {
            name: component().name,
            path: lookPath(look().name, component().slug),
          },
        ])}
      />
      <AgentLinks
        title={component().name}
        markdownPath={lookMarkdownPath(look().name, component().slug)}
        prompt={(url) =>
          `Add the ${look().label} look's ${component().name}, built on Menhir, from ${url}`
        }
        promptDescription="A prompt that asks your coding agent to add this component"
      />
      <p>
        {component().summary}{" "}
        <Show when={component().styles}>
          It is Menhir's{" "}
          <a href={`/docs/components/${component().slug}`}>
            {component().name}
          </a>
          , styled in the {look().label} look: its parts, props and keyboard
          behaviour are on that page.
        </Show>
      </p>
      <LiveExample styling={look().styling} look={look().name}>
        {props.example()}
      </LiveExample>
      <Section id="install" title="Install">
        <p>
          With the shadcn CLI, into the app's components folder, with what it
          needs:
        </p>
        <InstallCommand
          run={`shadcn@latest add ${siteUrl}${registryPath(look().name, component().slug)}`}
          fullWidth
        />
        <p>
          Or copy its source below. The look's setup, once per app, is on the{" "}
          <a href={`/${look().name}`}>{look().label} look's page</a>.
        </p>
      </Section>
      <Section id="source" title="Source">
        <For each={props.files}>{(file) => <FileBlock file={file} />}</For>
      </Section>
      <Section id="usage" title="Usage">
        <For each={props.usage}>{(file) => <FileBlock file={file} />}</For>
      </Section>
    </main>
  );
}
