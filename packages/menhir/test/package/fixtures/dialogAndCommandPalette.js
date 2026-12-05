// An app that uses every part of Dialog and of Command Palette, and the
// filter Combobox shares with it. Imports the compiled output, which is what
// a bundler without the `solid` condition gets.
import {
  CommandPalette,
  includesText,
} from "../../../dist/command-palette/index.js";
import { Combobox } from "../../../dist/combobox/index.js";
import { Dialog } from "../../../dist/dialog/index.js";

console.log(Dialog, CommandPalette, Combobox, includesText);
