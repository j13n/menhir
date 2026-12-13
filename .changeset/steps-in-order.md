---
"menhir": patch
---

Add Sortable (`menhir/sortable`): a list whose items the user puts in another order, with drag and drop by mouse, pen or touch, with the keyboard, or with a press on an item's Handle and one on the item whose place it takes. Render an Item for each `value` and set the new order in `onValueChange`, which is called once, on the drop. The stylesheet moves the items by `--sortable-y` or `--sortable-x`. Each step is announced to screen readers, in your words with `announce`, and the list or the page scrolls when an item is dragged near its edge.
