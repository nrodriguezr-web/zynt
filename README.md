# Zynt

Zynt is the software factory: one repo that makes many products from the same parts. LAB is its design system, in `packages/tokens` and `packages/kit`.

## First run

You need Node 22.13 or newer. Run this in the folder:

```sh
corepack enable        # makes pnpm available
pnpm install
pnpm verify            # everything should say PASS
pnpm --filter @product/plata web
```

To see it on your phone, run `pnpm --filter @product/plata start` and scan the code with Expo Go.

Then save the first version, with the `pnpm-lock.yaml` that the install created. CI needs it.

```sh
git init -b main && git add -A && git commit -m "V0: rails"
```

## Commands

| Command | What it does |
|---|---|
| `pnpm verify` | Says whether the work is done. Same checks for you, Claude and GitHub |
| `pnpm new-product mentu "Mentu"` | A product with a spec, a theme and a first screen |
| `pnpm new-feature plata budgets` | A screen with its spec, its data path and its tests |
| `pnpm add-component Chip "A small choice."` | A new part in the kit, with its test |
| `pnpm catalog` | Rewrites the kit's menu after you change a component |
| `pnpm tokens` | Rebuilds the theme after you replace `packages/tokens/tokens.json` |
| `pnpm report` | Speed, reuse and bypassed rules, per product |

## The line

| Step | Ask Claude Code | Done when |
|---|---|---|
| Signal | `/signal` | You know the one thing to fix next |
| Prototype | `/prototype` | 5 people finish the job |
| Spec | `/write-spec` | One sentence, three screens |
| Assemble | `/assemble` | `pnpm verify` passes |
| Ship | `/ship` | A real person uses it |
| Keep it small | `/cleanup`, weekly | Nothing unused, nothing near its limit |

## What verify blocks

Raw React Native UI, styles and colors outside the kit, sizes, spacing, corners, borders, text sizes and animation times typed by hand in the kit, UI libraries nobody approved, imports that point up or sideways, screens that skip the data path, missing or empty tests, switched-off checks, files over 200 lines, features over 30,000 tokens, unused files, the same component written twice, building past an unfinished spec, features without a spec, and rules without a test.

The limits and the approved packages are in `zynt.config.json`. An exception there needs a reason, and `pnpm report` counts it.

## What V0 does not have yet

- **Real data.** Plata shows an invented sample. V1 connects Supabase in `home.source.ts`.
- **Blocks.** `packages/blocks` is empty until a second product needs something.
- **The rest of LAB.** 13 components are here. Add the others when a screen needs them.
