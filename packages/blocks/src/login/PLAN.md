# Login: build plan

One chat per phase. Each one starts from `main` with the phase before it merged. To start one, say: "Build phase 1 of packages/blocks/src/login/PLAN.md".

What it does is in `SPEC.md`. How it looks is in the prototype: https://claude.ai/artifact/2LDh7Y62ZgG6ji7yfxEAJa (its owner only). Read its `HANDOFF.md` first. Where it disagrees with this plan, this plan wins.

Delete this file when the last phase ends.

## Status

| Phase | State |
|---|---|
| 1. Kit pieces | Built. Done when the owner has seen the pictures |
| 2. Shared login, tried in Mentu | Built. Done when the owner has tried it on a real iPhone and a real Android |
| 3. Real email codes | Next |
| 4. Google | Waiting |
| 5. Face or fingerprint | Waiting |

## Where each part goes

| Folder | What | From |
|---|---|---|
| `packages/kit` | The look: `AuthLayout`, `CodeInput`, `DriftWall`, `GoogleButton` | Phase 1 |
| `packages/blocks/src/login` | Flow, hook, steps and texts. No Supabase, no styles | Phase 2 |
| `products/mentu/features/login` | Wall cards, headline, what asks for login | Phase 2 |
| `packages/backend` | Supabase connection, login calls, saved session | Phase 3 |
| `products/mentu/supabase` | Mentu's settings, email templates and tables | Phase 3 |

## Phase 1: kit pieces

- New: `AuthLayout`, `CodeInput`, `DriftWall`, `GoogleButton`. `DriftWall` receives its cards, so it knows nothing about Mentu.
- `Input`: focus on open, submit from the keyboard, autofill for email. `Button`: `loading`. `Icon`: `mail`, `faceScan`.
- `AuthLayout` lifts the form by the keyboard's real height. The sizes are in the handoff, under "Heights that matter".
- No new packages.
- Google's own logo file comes from its server, `fonts.gstatic.com`, untouched. Never redraw it.
- Done when `pnpm verify` passes and the owner has seen pictures of each piece, light and dark.

## Phase 2: shared login, tried in Mentu

- Port `flow.js` to TypeScript, its checks to Jest and `copy.js` as it is. The service is a prop, `AuthPort`, and here it is the pretend one.
- Passwords stay off: keep their logic, do not build their two screens.
- Add switches for Google and for face or fingerprint. Anything still pretend must be off before real people use the app.
- Mentu: the welcome with the wall, and the sheet when someone taps Book. After login Book opens, so no extra message is needed.
- A link straight to a mentor opens the mentor, not the welcome.
- Change with it: `features/mentor/SPEC.md` R4, Mentu's `SPEC.md` (add "People can look around without an account; booking asks them to log in"), and the comment in `blocks/src/index.ts`.
- `pnpm verify` does not check that a block's rules have tests. Name them `R1: ...` anyway.
- Until phase 3 the app forgets everything when it closes, so the welcome shows every time.
- Done when the owner has tried every screen with a field on a real iPhone and a real Android.

## Phase 3: real email codes

- Create `packages/backend`. Needs a yes to change `AGENTS.md`, `zynt.config.json` and maybe `tools/`.
- Needs a yes to a package that keeps the session on the phone.
- The owner creates Mentu's Supabase project. Both email templates, sign-up and magic link, must contain `{{ .Token }}`, or people get a link instead of a code.
- Going back and sending again to the same email inside a minute is refused by Supabase. Today's flow would say "That didn't go through". Show the wait instead.
- Someone can go back or close while the code is being checked. The screen ignores the late answer, but the real service may have logged them in: listen to the session, or log them out.
- On the welcome, Android's own back button probably leaves the app instead of going back a step. In the sheet it goes back a step. Try it in phase 2 and fix it here if it bothers.
- You is blank, and it is where people will look for Log in, Log out and Delete my account. Build those three there.
- Before the first real person: terms and privacy pages, a second Supabase project so tests never touch real users, and a plan that does not pause after a week without use.
- Done when a new person gets in with their own email, closes the app and is still in.

## Phase 4: Google

- Needs a Google Cloud project, a native package and a development build. Expo Go is not enough.
- Check it on the web too: Mentu also runs there.
- Before the App Store, read Apple's rule 4.8: Google login asks for a second option that can hide the person's email.
- Done when Google works on iPhone, Android and web.

## Phase 5: face or fingerprint

- Build the "Welcome back" screen here (R8). It shows after logging out, which phase 3 adds.
- Choose how first. Phone unlock is simple, and only works on a phone where the person already logged in. Passkeys work on new phones, need a web domain, and are experimental in Supabase.
- Recommended: phone unlock.
- Done when it works on a real iPhone and a real Android, and "Not now" never asks again.

## Later

- Passwords.
- Plata, and login already plugged in when `pnpm new-product` creates an app.
