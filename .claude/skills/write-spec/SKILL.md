---
name: write-spec
description: Turns a tested prototype into a one-page product spec. Use after the prototype, or when SPEC.md still says TODO.
---
1. Ask what people finished and where they got stuck in the prototype. If nobody tried it, say so and offer `prototype` first.
2. If the product does not exist, run `pnpm new-product <slug> "<Name>"`.
3. Fill `products/<slug>/SPEC.md`: one sentence, three screens, what is out, how we know it works.
4. Every place where people got stuck is either solved in the spec or listed as out of scope.
5. Push back when the sentence needs an "and", or when there are more than three screens.
6. Show the spec and wait for a yes. Write no code before it.
