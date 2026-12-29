---
name: cleanup
description: Weekly upkeep that keeps the repo small and fast to read. Use once a week or when a feature nears its size limit.
---
1. Run `pnpm report` and `pnpm verify`.
2. Delete kit parts no product uses, unless a spec names them.
3. Split any feature above 70% of its size limit.
4. Remove exceptions that are no longer needed.
5. Look for two screens solving the same thing in different ways. Propose one block.
6. Change behavior in none of this. Show what you removed.
