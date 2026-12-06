---
"menhir": patch
---

Fix `Toast.swipe` throwing "Context can only be accessed under a reactive root" when a `Toast.Root` is created inside a held transition, such as a Toaster that mounts with a toast already up while a route loads.
