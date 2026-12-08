import type { ComponentDoc } from "./componentDocs/types";
import { repositoryUrl, siteDescription, siteUrl } from "./site";

/** Search results cut descriptions at about this many characters. */
export const DESCRIPTION_LIMIT = 160;

/** A component page's title: what people search for, then the site. */
export function componentTitle(name: string) {
  return `${name} component for SolidJS · Menhir`;
}

/**
 * A component page's description for search results and link previews: the
 * first sentence of its description, without the WAI-ARIA pattern after the
 * colon when the whole sentence is too long, or its summary.
 */
export function componentDescription(
  doc: Pick<ComponentDoc, "name" | "description" | "summary">,
) {
  const intro = `An unstyled, accessible ${doc.name} for SolidJS:`;
  const sentence = (doc.summary ?? firstSentence(doc.description)).replace(
    /\.$/,
    "",
  );
  const options = [sentence, sentence.replace(/: the WAI-ARIA .*$/, "")];
  const fits = options
    .map((text) => `${intro} ${lowerFirst(text)}.`)
    .find((description) => description.length <= DESCRIPTION_LIMIT);
  if (fits === undefined) {
    throw new Error(
      `${doc.name}'s description is too long for search results, even without its WAI-ARIA pattern. Give its ComponentDoc a summary.`,
    );
  }
  return fits;
}

/** The structured data for a page's place in the site: Menhir, then each crumb, by its path. */
export function breadcrumbs(crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Menhir", item: `${siteUrl}/` },
      ...crumbs.map((crumb) => ({
        name: crumb.name,
        item: `${siteUrl}${crumb.path}`,
      })),
    ].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...crumb,
    })),
  };
}

/** The structured data for a component page's place in the site. */
export function componentBreadcrumbs(name: string, slug: string) {
  return breadcrumbs([
    { name: "Components", path: "/docs/components" },
    { name, path: `/docs/components/${slug}` },
  ]);
}

/** A look's page title: what people search for, then the site. */
export function lookTitle(lookLabel: string) {
  return `${lookLabel} look: styled components for SolidJS · Menhir`;
}

/** A look component's page title. */
export function lookComponentTitle(lookLabel: string, name: string) {
  return `${name} in the ${lookLabel} look for SolidJS · Menhir`;
}

/** A look component's description for search results and link previews. */
export function lookComponentDescription(lookLabel: string, name: string) {
  const description = `A ${name} for SolidJS in the ${lookLabel} look, built on Menhir: copy its source, or install it with the shadcn CLI.`;
  if (description.length > DESCRIPTION_LIMIT) {
    throw new Error(
      `The ${lookLabel} look's ${name} has a description too long for search results.`,
    );
  }
  return description;
}

/**
 * The home page's structured data: the site, for the name search results
 * show, and the library as source code, with its repository and licence.
 */
export function homeStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "Menhir", url: `${siteUrl}/` },
      {
        "@type": "SoftwareSourceCode",
        name: "Menhir",
        description: siteDescription,
        url: `${siteUrl}/`,
        codeRepository: repositoryUrl,
        programmingLanguage: "TypeScript",
        runtimePlatform: "SolidJS",
        license: "https://opensource.org/licenses/MIT",
      },
    ],
  };
}

function firstSentence(text: string) {
  return text.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? text;
}

/** "A control" to "a control"; a name such as "WAI-ARIA" stays as it is. */
function lowerFirst(text: string) {
  return /^[A-Z](?![A-Z])/.test(text)
    ? text[0].toLowerCase() + text.slice(1)
    : text;
}
