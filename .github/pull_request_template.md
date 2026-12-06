## Summary

<!-- The change in the smallest view that makes it clear: a diff of a call or component tree, pseudocode, or a diagram. Link the issue: "Fixes #123". -->

## Evidence

<!-- That it works: the test that failed before and passes now, or a screenshot. -->

- **Before:**
  **After:**

## Merge Danger

**Door:** <!-- two-way (easy to roll back) or one-way -->

**Blast Radius:** <!-- one word, such as Toast, CI or consumers -->

<!--
A change to packages/menhir/src or packages/menhir/package.json needs a changeset:
pnpm changeset --patch menhir -m "<what changed for users>", or pnpm changeset --empty
for a change users cannot notice. See CONTRIBUTING.md.
-->
