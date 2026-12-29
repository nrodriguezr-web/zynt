---
name: ship
description: Puts a product in front of real users. Use when verify passes and the owner wants to release.
---
1. Run `pnpm verify`. Stop if it fails.
2. Check that the source reads real data, not the sample.
3. Web first: `pnpm --filter @product/<slug> build:web`, then deploy `products/<slug>/dist`. Ask before any deploy.
4. App stores only for products that already have users. Apple rejects many similar apps from one template.
5. When the first real person uses it, write the date in SPEC.md after "First real user".
