---
name: assemble
description: Builds one feature of a product from Zynt's parts. Use to add or change a screen.
---
1. Read the spec, the feature folder and `packages/kit/CATALOG.md`. Nothing else.
2. Map each element of the screen to a kit component. Show the map, with the gaps.
3. For each gap, run `pnpm add-component <Name> "<what it is for>"`, build it from tokens, test it, run `pnpm catalog`.
4. New screen? Run `pnpm new-feature <product> <feature>`.
5. Fill in this order: source, adapter with its tests, hook, screen with its test.
6. Something here already exists in another product? Move it to `packages/blocks` and import it from both.
7. Run `pnpm verify` until it passes.
8. Run the `reviewer` agent. Give it the product name and the output of `git status --short` and `git diff HEAD`, not your reasons. Fix what is not done, run `pnpm verify` again, and pass its "owner must read" list to the owner as it is.
