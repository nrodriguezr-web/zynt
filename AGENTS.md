# Zynt

Zynt is one repo that makes many products from the same parts. LAB is its design system: `kit` and `tokens`. You assemble; `pnpm verify` decides whether it is done.

## Map

| Folder | What | May import |
|---|---|---|
| `products/<name>` | One app: spec, routes, features | blocks, kit |
| `packages/blocks` | Finished pieces two products share | kit |
| `packages/kit` | LAB components. The only place with styles | tokens |
| `packages/tokens` | Colors, type, spacing, one theme per brand | nothing |
| `tools` | Commands and the inspector | - |

## Read only this

1. `products/<name>/SPEC.md`
2. The one feature folder you are changing, its `SPEC.md` first
3. `packages/kit/CATALOG.md`, never the kit's source, unless you are changing the kit

## How work happens

- One feature per session.
- New things come from a command: `pnpm new-product`, `pnpm new-feature`, `pnpm add-component`.
- Reuse before you add. Text, spacing, roundings and colors come from tokens; layout limits from `packages/kit/src/internal/layout.ts`. A new token or limit needs the owner's yes.
- Missing a UI piece? Add it to the kit first, then use it.
- A feature's `SPEC.md` says how it works today. Behavior changes? Overwrite the rule in the same change, and name its test after it: `R1: ...`.
- Data path: source, adapter, hook, screen.
- Routes in `app/` only point to a screen.
- Code is in English. What people read is in the product's language.

## When verify fails

Fix the cause. Never edit `tools/`, `zynt.config.json` or a test's expectation to make it pass. If a rule is wrong, stop and say why.

## Skills

In order: `signal`, `prototype`, `write-spec`, `assemble`, `ship`. Then `cleanup`, weekly.
