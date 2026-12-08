---
"menhir": patch
---

The styling skill's looks now declare the light `color-scheme` in their setup, beside the dark one. Without it, a production build for browsers that lack `light-dark()`, Vite's default, lost the look's light colours.
