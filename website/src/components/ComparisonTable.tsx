import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import type { EntryPointSize } from "virtual:menhir-sizes";
import type { ComparedLibrary } from "virtual:size-comparison";

import { formatSize } from "../formatSize";
import TableScroll from "./TableScroll";

/**
 * Each component's size in menhir beside its size in other libraries, each
 * with its difference from menhir's, then the module and version measured in
 * each library. Only a component's own entry point has a row: a utility, such
 * as `menhir/color-scheme/cookie`, or a further entry point of a component,
 * such as `menhir/form/standard-schema`, is left out.
 *
 * The last row is of the components imported together. A library's
 * difference there is from the same components of menhir, so a library
 * that lacks some is compared on the ones it has, and says how many.
 *
 * A note on one library's size of one component is numbered in its cell, in
 * superscript, and shown under the table.
 */
export default function ComparisonTable(props: {
  sizes: readonly EntryPointSize[];
  libraries: readonly ComparedLibrary[];
  /** Every compared component of menhir together; without it, no total row. */
  menhirTotal?: number;
  /** Display names by slug; a component without one shows its slug. */
  components: readonly { slug: string; name: string }[];
  notes?: readonly ComparisonNote[];
}) {
  const sizeColumnWidth = () => `${82 / (props.libraries.length + 1)}%`;
  const rows = () => props.sizes.filter((row) => !slug(row).includes("/"));
  const slug = (row: EntryPointSize) => row.entryPoint.slice("menhir/".length);
  const name = (row: EntryPointSize) =>
    props.components.find((component) => component.slug === slug(row))?.name ??
    slug(row);
  const noteNumber = (library: ComparedLibrary, row: EntryPointSize) => {
    const i = (props.notes ?? []).findIndex(
      (note) => note.library === library.name && note.component === slug(row),
    );
    return i === -1 ? undefined : i + 1;
  };

  return (
    <Show
      when={rows().length > 0 && props.libraries.length > 0}
      fallback={<p>Not measured yet</p>}
    >
      <TableScroll label="Sizes compared">
        <table class="min-w-xl tabular-nums">
          {/* The size columns share the width evenly, so a size and its
              difference sit at the same place in every column. */}
          <colgroup>
            <col />
            <For each={[undefined, ...props.libraries]}>
              {() => <col style={{ width: sizeColumnWidth() }} />}
            </For>
          </colgroup>
          <caption class="mb-2 caption-top text-left text-sm text-stone-500 dark:text-stone-400">
            Minified and gzipped, each library's framework left out
          </caption>
          <thead>
            <tr>
              <th scope="col">Component</th>
              <th scope="col" class={[MENHIR_COLUMN, MENHIR_COLUMN_START]}>
                Menhir
                <span class="block text-xs font-normal text-stone-500 dark:text-stone-400">
                  Solid 2.0
                </span>
              </th>
              <For each={props.libraries}>
                {(library) => (
                  <th scope="col">
                    {library.name}
                    <span class="block text-xs font-normal text-stone-500 dark:text-stone-400">
                      {library.framework}
                    </span>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          {/* The line above the total row is stronger than the lines between
              components. It is the last component's bottom border: in a
              collapsed table that one wins over the total row's top border. */}
          <tbody
            class={{
              "[&>tr:last-child>*]:border-b-stone-400 dark:[&>tr:last-child>*]:border-b-stone-500":
                props.menhirTotal !== undefined,
            }}
          >
            <For each={rows()}>
              {(row, i) => (
                <tr>
                  <th scope="row">
                    <a
                      href={`/docs/components/${slug(row)}`}
                      class="whitespace-nowrap"
                    >
                      {name(row)}
                    </a>
                  </th>
                  <td
                    class={[
                      MENHIR_COLUMN,
                      {
                        [MENHIR_COLUMN_END]:
                          props.menhirTotal === undefined &&
                          i() === rows().length - 1,
                      },
                    ]}
                  >
                    {formatSize(row.size)}
                  </td>
                  <For each={props.libraries}>
                    {(library) => (
                      <td>
                        <Show
                          when={library.components[slug(row)]}
                          fallback={<None />}
                        >
                          {(component) => (
                            <>
                              {formatSize(component().size)}
                              <Show when={noteNumber(library, row)}>
                                {(n) => <NoteMark n={n()} />}
                              </Show>
                              <SizeDifference
                                size={component().size}
                                base={row.size}
                              />
                            </>
                          )}
                        </Show>
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
          <Show when={props.menhirTotal}>
            {(menhirTotal) => (
              <tfoot>
                <tr>
                  <th scope="row">
                    All together
                    <span class="block text-xs font-normal text-stone-500 dark:text-stone-400">
                      Shared code counted once
                    </span>
                  </th>
                  <td class={[MENHIR_COLUMN, MENHIR_COLUMN_END]}>
                    {formatSize(menhirTotal())}
                  </td>
                  <For each={props.libraries}>
                    {(library) => (
                      <td>
                        <Show when={library.total} fallback={<None />}>
                          {(total) => (
                            <>
                              {formatSize(total().size)}
                              <SizeDifference
                                size={total().size}
                                base={total().menhir}
                              />
                              <Show
                                when={
                                  Object.keys(library.components).length <
                                  rows().length
                                }
                              >
                                <span class="block text-xs text-stone-500 dark:text-stone-400">
                                  {Object.keys(library.components).length} of{" "}
                                  {rows().length} components, against{" "}
                                  {formatSize(total().menhir)}
                                </span>
                              </Show>
                            </>
                          )}
                        </Show>
                      </td>
                    )}
                  </For>
                </tr>
              </tfoot>
            )}
          </Show>
        </table>
      </TableScroll>
      <Show when={props.notes?.length}>
        <ol
          aria-label="Notes"
          class="my-3 list-none space-y-1 text-sm text-stone-500 dark:text-stone-400"
        >
          <For each={props.notes}>
            {(note, i) => (
              <li id={`comparison-note-${i() + 1}`}>
                <sup>{i() + 1}</sup> {note.children}
              </li>
            )}
          </For>
        </ol>
      </Show>
      <ul
        aria-label="Modules measured"
        class="my-3 list-disc space-y-1 pl-6 text-sm"
      >
        <For each={props.libraries}>
          {(library) => (
            <li>
              {library.name}:{" "}
              <Show
                when={Object.keys(library.components).length > 0}
                fallback="none of these components yet"
              >
                <For each={Object.values(library.components)}>
                  {(component, i) => (
                    <>
                      {i() > 0 && ", "}
                      <code>{component.module}</code> {component.version}
                    </>
                  )}
                </For>
              </Show>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}

/**
 * Menhir's sizes stand apart from the others: bold, in an outlined column.
 * The column's header closes the outline at the top, and its last cell at
 * the bottom; the cells next to it keep their text off the outline.
 */
const MENHIR_COLUMN =
  "border-x border-x-stone-900 px-3 font-semibold dark:border-x-stone-100 [&+*]:pl-3";
const MENHIR_COLUMN_START =
  "border-t border-t-stone-900 dark:border-t-stone-100";
const MENHIR_COLUMN_END = "border-b-stone-900 dark:border-b-stone-100";

/** A note on one library's size of one component. */
export type ComparisonNote = {
  /** The library's name, such as `Base UI`. */
  library: string;
  /** The subpath of menhir's entry point, such as `menubar`. */
  component: string;
  children: JSX.Element;
};

/** A note's number, linked to the note under the table. */
function NoteMark(props: { n: number }) {
  return (
    <sup>
      <a href={`#comparison-note-${props.n}`} aria-label={`Note ${props.n}`}>
        {props.n}
      </a>
    </sup>
  );
}

/** A dash, read as "None": the library does not have the component. */
function None() {
  return (
    <>
      <span aria-hidden="true">—</span>
      <span class="sr-only">None</span>
    </>
  );
}

/**
 * How much larger or smaller `size` is than menhir's `base`, as a percentage
 * of `base`, on its own line under the size: a triangle up for larger, down
 * for smaller. Screen readers get
 * the difference in words instead of the triangle.
 */
function SizeDifference(props: { size: number; base: number }) {
  const percent = () =>
    Math.round(((props.size - props.base) / props.base) * 100);

  return (
    <span
      class={[
        "block text-xs whitespace-nowrap",
        percent() > 0
          ? "text-rose-700 dark:text-rose-400"
          : percent() < 0
            ? "text-emerald-700 dark:text-emerald-400"
            : "text-stone-500 dark:text-stone-400",
      ]}
    >
      <span aria-hidden="true">
        <Show when={percent() !== 0}>
          <svg
            viewBox="0 0 10 10"
            class="mr-0.5 inline-block size-2 fill-current align-baseline"
          >
            <path d={percent() > 0 ? "M5 1 9 9H1Z" : "M1 1H9L5 9Z"} />
          </svg>
        </Show>
        {Math.abs(percent())}%
      </span>
      <span class="sr-only">
        {percent() > 0
          ? `, ${percent()}% larger than Menhir`
          : percent() < 0
            ? `, ${-percent()}% smaller than Menhir`
            : ", the same size as Menhir"}
      </span>
    </span>
  );
}
