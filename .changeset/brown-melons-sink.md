---
"menhir": patch
---

Add Command Palette (`menhir/command-palette`): a search field over a list of commands, filtered as you type, where a click or Enter runs the active command. Inside `CommandPalette.Popup` it is a modal Dialog that closes with the reason `"item-press"` once a command runs; without a Popup it sits on the page. The first command is active as it opens and whenever the commands change. Its Root renders Dialog's Root, and Trigger, Title, Description and Close are Dialog's parts. The Root takes `inputValue`, `defaultInputValue` and `onInputValueChange`; the text is emptied once the palette has closed. `includesText` is exported from `menhir/command-palette` too, and is unchanged in `menhir/combobox`, `menhir/autocomplete` and `menhir/multi-combobox`.
