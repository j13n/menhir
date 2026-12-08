import DisclosureExamples from "../home/DisclosureExamples";
import DisplayExamples from "../home/DisplayExamples";
import FormExamples from "../home/FormExamples";
import InputExamples from "../home/InputExamples";
import MenuExamples from "../home/MenuExamples";
import OverlayExamples from "../home/OverlayExamples";
import PickerExamples from "../home/PickerExamples";
import InstallCommand from "../components/InstallCommand";
import MenhirScene from "../components/MenhirScene";
import PageHead from "../components/PageHead";
import bootstrapCard from "../components/BootstrapCard.module.css";
import bootstrapBadge from "../looks/bootstrap/badge.module.css";
import { Button as BootstrapButton } from "../looks/bootstrap/components/button";
import { Switch as BootstrapSwitch } from "../looks/bootstrap/components/switch";
import { Button as ShadcnButton } from "../looks/shadcn/components/button";
import { Switch as ShadcnSwitch } from "../looks/shadcn/components/switch";
import { homeStructuredData } from "../pageHead";
import { siteDescription, tagline } from "../site";

const approachItem =
  "rounded-xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900/60";
const approachNumber = "font-mono text-sm text-stone-500";

export default function Home() {
  return (
    <>
      <PageHead
        title={`Menhir · ${tagline}`}
        description={siteDescription}
        structuredData={homeStructuredData()}
      />
      <main class="max-w-none">
        <div class="grid items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-10">
          <h1 class="m-0 text-center text-6xl font-bold tracking-tight md:text-right md:text-7xl">
            Menhir
          </h1>
          <MenhirScene />
          <div class="text-center md:text-left">
            <p class="m-0 text-xl text-stone-600 dark:text-stone-400">
              {tagline}
            </p>
            <p class="mt-3 mb-0">
              <a href="/docs/getting-started" class="font-medium">
                Get started →
              </a>
            </p>
          </div>
        </div>

        <p class="mx-auto mt-14 mb-0 max-w-2xl text-center text-stone-600 dark:text-stone-400">
          Menhir is a library of UI components for SolidJS: unstyled, accessible
          primitives such as Dialog, Menu, Select, Combobox and Tabs, each its
          own entry point. Style them with your own CSS, or copy them styled
          from the <a href="/shadcn">shadcn</a> or{" "}
          <a href="/bootstrap">Bootstrap</a> look.{" "}
          <a href="/docs/components">See every component</a>.
        </p>

        <div class="mt-8 flex justify-center">
          <InstallCommand packages={["menhir"]} />
        </div>

        <ol
          aria-label="Approach"
          class="mt-24 grid list-none gap-6 p-0 md:grid-cols-2 xl:grid-cols-4"
        >
          <li class={approachItem}>
            <span class={approachNumber}>1</span>
            <h2 class="mt-1 mb-2 text-lg">Solid 2.0 idioms</h2>
            <p class="m-0">
              Written for Solid 2.0, not translated from React or Solid 1.x.
              Solid decides the API and the internals.
            </p>
          </li>
          <li class={approachItem}>
            <span class={approachNumber}>2</span>
            <h2 class="mt-1 mb-2 text-lg">WAI-ARIA</h2>
            <p class="m-0">
              Each component follows its{" "}
              <a href="https://www.w3.org/WAI/ARIA/apg/patterns/">
                WAI-ARIA Authoring Practices
              </a>{" "}
              pattern for roles, states and keyboard behaviour.
            </p>
          </li>
          <li class={approachItem}>
            <span class={approachNumber}>3</span>
            <h2 class="mt-1 mb-2 text-lg">Size</h2>
            <p class="m-0">
              A component costs only what it uses. Every component's{" "}
              <a href="/docs/bundle-size">size</a> is published.
            </p>
          </li>
          <li class={approachItem}>
            <span class={approachNumber}>4</span>
            <h2 class="mt-1 mb-2 text-lg">Styling skill</h2>
            <p class="m-0">
              The package ships no styles. Its{" "}
              <a href="/docs/styling">styling skill</a> has your coding agent
              style every component in one look:{" "}
              <span
                data-look="shadcn"
                class="inline-flex w-fit items-center rounded-full border border-transparent bg-primary px-2 py-0.5 text-xs font-medium whitespace-nowrap text-primary-foreground"
              >
                shadcn
              </span>
              ,{" "}
              {/* The Bootstrap look's tokens also give their element the
                  look's page background, which a line of text keeps out. */}
              <span data-look="bootstrap" style={{ background: "none" }}>
                <span class={[bootstrapBadge.badge, bootstrapBadge.primary]}>
                  Bootstrap
                </span>
              </span>{" "}
              or your own.
            </p>
          </li>
        </ol>

        <section
          aria-labelledby="styled"
          class="mt-24 grid items-center gap-8 md:grid-cols-2"
        >
          <div>
            <h2 id="styled" class="m-0 text-2xl font-semibold">
              Styled and ready to copy
            </h2>
            <p class="mt-3 mb-0 text-stone-600 dark:text-stone-400">
              Want a look now? The components come styled in the shadcn and
              Bootstrap looks, built on Menhir's parts: copy one into your app,
              or install it with the shadcn CLI. It is then your code to change.
            </p>
            <ul class="mt-3 mb-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
              <li>
                <a href="/shadcn" class="font-medium">
                  See the shadcn look →
                </a>
              </li>
              <li>
                <a href="/bootstrap" class="font-medium">
                  See the Bootstrap look →
                </a>
              </li>
            </ul>
          </div>
          <div class="flex flex-col gap-4">
            <div
              class="live-example flex flex-col gap-4 rounded-xl border border-stone-200 p-6 dark:border-stone-800"
              data-look="shadcn"
            >
              <label class="flex items-center justify-between gap-6 text-sm font-medium">
                Comments on your posts
                <ShadcnSwitch.Root name="home-comments" defaultChecked>
                  <ShadcnSwitch.Thumb />
                </ShadcnSwitch.Root>
              </label>
              <div class="flex justify-end gap-2">
                <ShadcnButton variant="outline">Undo</ShadcnButton>
                <ShadcnButton>Save settings</ShadcnButton>
              </div>
            </div>
            <div
              class="live-example unstyled-example rounded-xl!"
              data-look="bootstrap"
            >
              <div class={bootstrapCard.card}>
                <label class={bootstrapCard.row}>
                  Weekly summary
                  <BootstrapSwitch.Root name="home-summary">
                    <BootstrapSwitch.Thumb />
                  </BootstrapSwitch.Root>
                </label>
                <div class={bootstrapCard.footer}>
                  <BootstrapButton variant="secondary">Undo</BootstrapButton>
                  <BootstrapButton>Save changes</BootstrapButton>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Examples" class="mt-24">
          <InputExamples />
          <FormExamples />
          <PickerExamples />
          <DisclosureExamples />
          <OverlayExamples />
          <MenuExamples />
          <DisplayExamples />
        </section>
      </main>

      <footer class="mt-24 border-t border-stone-200 pt-6 text-sm text-stone-500 dark:border-stone-800">
        <p class="m-0">
          Menhir draws inspiration from{" "}
          <a href="https://base-ui.com">Base UI</a>,{" "}
          <a href="https://www.radix-ui.com">Radix</a>, and the Solid UI
          libraries <a href="https://kobalte.dev">Kobalte</a> and{" "}
          <a href="https://corvu.dev">corvu</a>. Thanks to their authors.
        </p>
      </footer>
    </>
  );
}
