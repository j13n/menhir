---
"menhir": patch
---

Add Drawer (`menhir/drawer`): a modal panel at an edge of the screen, from `side` (`top`, `right`, `bottom`, `left`, `start` or `end`), that is swiped away toward that edge by mouse, pen or touch, past `swipeThreshold` or with a flick, reporting the reason `"swipe"`. It is a Dialog whose Popup takes the side and the swipe: Root, Trigger, Title, Description and Close are Dialog's parts. A drag that starts in a text field, editable content, selected text or content that scrolls stays with it. `Toast.swipe` now also closes a toast on a flick, and only the primary pointer starts a swipe.
