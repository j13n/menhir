export * as Combobox from "./index.parts.ts";
// `core`'s, shared with Autocomplete, Multi Combobox and Command Palette
// (#294), its own import, so that an app that filters otherwise does not
// bundle it (README, "Filtering is the consumer's").
export { includesText } from "../core/includesText.ts";
