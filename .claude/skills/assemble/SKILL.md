---
name: assemble
description: Builds one feature of a product from Zynt's parts. Use to add or change a screen.
---
1. Read the product's spec, the feature folder and `packages/kit/CATALOG.md`. Nothing else.
2. Does it change what people see or can do? Decide which rules to add, change or remove, only from what the owner asked. Do not wait for a yes. If it is a bug in an existing rule, start with a test that fails instead.
3. Map each element of the screen to a kit component. Show the map, with the gaps.
4. For each gap, run `pnpm add-component <Name> "<what it is for>"`, build it from tokens, test it, run `pnpm catalog`.
5. New screen? Run `pnpm new-feature <product> <feature>`.
6. Put the rules in the feature's `SPEC.md`. Overwrite the old ones and keep no history: git has it. If the owner gave a reason, add it to Decisions.
7. Fill in this order: source, adapter with its tests, hook, screen with its test. Every rule has a test named after it.
8. Something here already exists in another product? Move it to `packages/blocks` and import it from both.
9. Run `pnpm verify` until it passes.
10. Run the `reviewer` agent. Give it the product name, the owner's request word for word, and the output of `git status --short` and `git diff HEAD`, not your reasons. Fix what is not done and what is wrong in the spec, run `pnpm verify` again, and pass its "owner must read" list to the owner as it is.
11. End by telling the owner which rules were added, changed or removed, one line each.
