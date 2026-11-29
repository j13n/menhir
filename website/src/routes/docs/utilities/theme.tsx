import cookieSize from "virtual:menhir-sizes/theme/cookie";
import localStorageSize from "virtual:menhir-sizes/theme/local-storage";

import ApiTable from "../../../components/ApiTable";
import type { ApiRow } from "../../../components/ApiTable";
import CodeBlock from "../../../components/CodeBlock";
import ComponentExample from "../../../components/ComponentExample";
import PageHead from "../../../components/PageHead";
import Section from "../../../components/Section";
import { themeExample } from "../../../examples/theme";
import { formatMeasuredSize } from "../../../formatSize";
import { css, ts, tsx } from "../../../highlight";

const setup = tsx`import { createTheme, themeScript } from "menhir/theme/local-storage";

// Every theme the reader can choose, and the one shown until they do.
// Give createTheme and themeScript the same options.
export const themeOptions = {
  themes: ["paper", "slate", "forest"],
  defaultTheme: "paper",
} as const;

// In the document's <head>, before the styles. As a child, the script would
// be HTML-escaped, so pass it as innerHTML.
<script innerHTML={themeScript(themeOptions)} />

// In the component that changes the theme:
const theme = createTheme(themeOptions);
theme.setTheme("slate");`;

const themeCss = css`:root[data-theme="paper"] {
  color-scheme: light;
  --background: #fbf7ee;
  --text: #3d2e1f;
}
:root[data-theme="slate"] {
  color-scheme: dark;
  --background: #1e293b;
  --text: #f1f5f9;
}`;

const serverDocument = tsx`import { getRequestEvent } from "@solidjs/web";
import { themeFromCookie, themeScript } from "menhir/theme/cookie";

// The server's document. Pass the options given to createTheme.
const theme = themeFromCookie(
  getRequestEvent()?.request.headers.get("cookie"),
  themeOptions,
);

<html lang="en" data-theme={theme}>
  <head>
    <script innerHTML={themeScript(themeOptions)} />
  </head>
  ...
</html>`;

const nonceScript = tsx`// nonce: the one the server made for this response, as in
// Content-Security-Policy: script-src 'nonce-<nonce>'
<script nonce={nonce} innerHTML={themeScript(themeOptions)} />`;

const withColorScheme = ts`// data-color-scheme="dark" and data-theme="nord" on <html>.
const colorScheme = createColorScheme();
const theme = createTheme(themeOptions);`;

const withColorSchemeCss = css`:root[data-theme="nord"] {
  --background: #eceff4;
}
:root[data-theme="nord"][data-color-scheme="dark"] {
  --background: #2e3440;
}`;

const followSystem = ts`export const themeOptions = {
  themes: ["system", "paper", "slate", "forest"],
  defaultTheme: "system",
} as const;`;

const followSystemCss = css`:root[data-theme="paper"],
:root[data-theme="system"] {
  color-scheme: light;
  --background: #fbf7ee;
  --text: #3d2e1f;
}
:root[data-theme="slate"] {
  color-scheme: dark;
  --background: #1e293b;
  --text: #f1f5f9;
}
@media (prefers-color-scheme: dark) {
  :root[data-theme="system"] {
    color-scheme: dark;
    --background: #1e293b;
    --text: #f1f5f9;
  }
}`;

const followSystemTailwind = css`/* slate: applies under slate, and under system while the system is dark,
   as in class="bg-amber-50 slate:bg-slate-800". */
@custom-variant slate {
  &:where([data-theme="slate"], [data-theme="slate"] *) {
    @slot;
  }
  @media (prefers-color-scheme: dark) {
    &:where([data-theme="system"], [data-theme="system"] *) {
      @slot;
    }
  }
}`;

const options: ApiRow[] = [
  {
    name: "themes",
    type: "readonly string[]",
    description:
      "Every theme the reader can choose. Names use letters, digits, - and _. Their union is the type of a theme.",
  },
  {
    name: "defaultTheme",
    type: "string",
    description:
      "One of themes: the theme shown until the reader chooses. Choosing it removes the saved value.",
  },
  {
    name: "storageKey",
    type: "string",
    description:
      'The localStorage key, or the cookie name, the choice is saved under. Default "theme".',
  },
  {
    name: "attribute",
    type: '"class" | `data-${string}`',
    description:
      'Where the theme goes on <html>: a data attribute set to its name, default "data-theme", or "class" for a class named after it.',
  },
];

const state: ApiRow[] = [
  {
    name: "theme",
    type: "() => Theme",
    description:
      "The reader's theme. The default until the page has settled; from menhir/theme/cookie, the saved theme from the first render.",
  },
  {
    name: "setTheme",
    type: "(theme: Theme) => void",
    description:
      "Saves a theme and applies it, in every instance in the tab and in other tabs (with a cookie, once they are shown again). Choosing the default removes the saved value. Call it from an event handler.",
  },
];

const functions: ApiRow[] = [
  {
    name: "createTheme",
    type: "(options) => ThemeState",
    description:
      "The reader's theme, saved and applied to <html>. Call it in a component; it returns the state below.",
  },
  {
    name: "themeScript",
    type: "(options) => string",
    description:
      "The source of the head script that applies the theme before the first paint. Give it the same options as createTheme.",
  },
  {
    name: "themeFromCookie",
    type: "(cookieHeader, options) => Theme",
    description:
      "From menhir/theme/cookie only: the theme saved in a request's Cookie header, or the default.",
  },
];

export default function ThemePage() {
  return (
    <main>
      <PageHead
        title="Theme utility for SolidJS · Menhir"
        description="A SolidJS utility for the reader's choice out of the themes you list, saved in localStorage or a cookie, applied to <html> and kept in step across tabs."
      />
      <h1>Theme</h1>
      <p>
        The reader's choice of theme, out of the themes you list, saved in{" "}
        <code>localStorage</code> or a cookie and applied to{" "}
        <code>&lt;html&gt;</code>. It stays in step across tabs. A utility, not
        a component: the control is yours, and so is how each theme looks. A
        theme is just a theme, light or dark; for the reader's light, dark or
        system choice, use{" "}
        <a href="/docs/utilities/color-scheme">Color Scheme</a>.
      </p>
      <dl>
        <dt>Entry points</dt>
        <dd>
          <code>menhir/theme/local-storage</code>,{" "}
          {formatMeasuredSize(localStorageSize)}
        </dd>
        <dd>
          <code>menhir/theme/cookie</code>, {formatMeasuredSize(cookieSize)}
        </dd>
      </dl>
      <ComponentExample
        tailwind={themeExample.tailwind}
        css={themeExample.css}
      />
      <Section id="setup" title="Setup">
        <p>
          Import from the entry point for where the choice is saved. Both export
          the same functions, so switching is a change of import. Use{" "}
          <code>menhir/theme/local-storage</code> unless the server renders each
          page per request and should send the chosen theme; then use{" "}
          <code>menhir/theme/cookie</code> (see Server rendering).
        </p>
        <p>
          List the themes, add the head script so the saved theme is applied
          before the page first paints, and call <code>createTheme</code> in the
          component that changes it:
        </p>
        <CodeBlock code={setup} />
        <p>
          Style each theme from the attribute. Each theme can say whether it is
          light or dark with <code>color-scheme</code>, so native controls and
          scrollbars match it:
        </p>
        <CodeBlock code={themeCss} />
        <p>
          The server cannot see <code>localStorage</code>, so the state starts
          as the default theme and catches up once the page settles; the head
          script has already applied the saved theme by then. A saved name that
          is no longer in <code>themes</code> reads as the default.
        </p>
        <p>
          Offer the themes in a <a href="/docs/components/select">Select</a>, as
          the example does, or in a radio group or a menu: give it{" "}
          <code>theme()</code> as its value and call <code>setTheme</code> when
          it changes. With <code>attribute: "class"</code>, every theme name is
          a class Menhir owns on <code>&lt;html&gt;</code>: changing the theme
          removes all of them before adding one.
        </p>
      </Section>
      <Section id="server-rendering" title="Server rendering">
        <p>
          From <code>menhir/theme/cookie</code>, the choice is saved in a cookie
          that the browser sends with every request, so the server can render
          it. <code>createTheme</code> reads the cookie itself, from{" "}
          <code>getRequestEvent()</code> on the server, so its state is right
          from the first render. Put the attribute on <code>&lt;html&gt;</code>{" "}
          with <code>themeFromCookie</code>:
        </p>
        <CodeBlock code={serverDocument} />
        <p>
          The page has to be rendered for each request: a prerendered page has
          no cookie to read, so it shows the default and disagrees with the
          saved theme when it hydrates. Cookies have no event for changes made
          in other tabs, so another tab picks up a theme when it is shown again.
        </p>
      </Section>
      <Section id="content-security-policy" title="Content Security Policy">
        <p>
          A policy without <code>'unsafe-inline'</code> blocks the head script
          until it is allowed. A server that renders each page can put its nonce
          on the element:
        </p>
        <CodeBlock code={nonceScript} />
        <p>
          A prerendered page can allow the SHA-256 hash of what{" "}
          <code>themeScript</code> returns instead, as{" "}
          <a href="/docs/utilities/color-scheme#content-security-policy">
            Color Scheme
          </a>{" "}
          shows. Compute the hash in the build: it changes when the options do,
          such as the list of themes.
        </p>
      </Section>
      <Section id="with-color-scheme" title="With Color Scheme">
        <p>
          Most sites have either a light, dark or system choice or a list of
          themes. A site with both runs the two side by side: each has its own
          attribute and storage key, so each theme can have a light and a dark
          look.
        </p>
        <CodeBlock code={withColorScheme} />
        <CodeBlock code={withColorSchemeCss} />
      </Section>
      <Section id="following-the-system" title="Following the system">
        <p>
          To follow the system with a theme for each look, such as paper while
          the system is light and slate while it is dark, add a theme for that
          choice and style it with a media query. Unlike With Color Scheme, the
          reader makes one choice: System sits in the same list as the fixed
          themes.
        </p>
        <CodeBlock code={followSystem} />
        <CodeBlock code={followSystemCss} />
        <p>
          The browser switches looks when the system does, and the head script
          has put <code>system</code> on <code>&lt;html&gt;</code> before the
          first paint, so the page never shows the wrong one. The server sends{" "}
          <code>system</code> as it is, so cookie storage needs nothing more.
        </p>
        <p>
          The dark look's values are written twice, for slate and in the media
          query. With Tailwind CSS, a custom variant can hold the pair instead,
          so each class is written once and Tailwind writes both rules:
        </p>
        <CodeBlock code={followSystemTailwind} />
        <p>
          <code>theme()</code> returns <code>system</code>, not the look on
          screen; a component that needs the look reads{" "}
          <code>matchMedia("(prefers-color-scheme: dark)")</code>. The pair is
          the app's: the reader cannot choose which theme shows while the system
          is light and which while it is dark.
        </p>
      </Section>
      <Section id="api" title="API reference">
        <ApiTable label="Functions" head="Function" rows={functions} />
        <h3>Options</h3>
        <p>
          Taken by <code>createTheme</code>, <code>themeScript</code> and{" "}
          <code>themeFromCookie</code>. Pass them all the same options.
        </p>
        <ApiTable label="Options" head="Option" rows={options} />
        <h3>State</h3>
        <p>
          What <code>createTheme</code> returns. <code>Theme</code> is the union
          of the names in <code>themes</code>.
        </p>
        <ApiTable label="State" head="Field" rows={state} />
      </Section>
    </main>
  );
}
