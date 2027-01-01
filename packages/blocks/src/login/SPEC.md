# Login

Purpose: get into any Zynt app in under a minute, without a password.

Shared by every product. Mentu is the first one to use it. The steps to build it are in `PLAN.md`.

**The service is still a pretend one:** it lets anyone in and sends no email. When a phase ends, its rules move to "Works today".

## Works today, with a pretend service

- R1: When I enter my email, I get a code. If I am new, that creates my account and asks only my first name, which I can skip.
- R2: When my email is incomplete, it says so and sends nothing.
- R3: When I type the sixth digit, it checks the code by itself. I can also paste it.
- R4: When the code is wrong, I stay there, it says so, and typing clears the message.
- R5: When a minute has passed, I can ask for another code.
- R6: When I use Google, I need no code and no name. Closing Google's window is not an error.
- R7: When I log in for the first time on a phone that has it, I am offered face or fingerprint once. "Not now" is final. Until phase 3 the app forgets that answer when it closes, and until phase 5 it does not check whether the phone has it: the product's switch decides.
- R9: When a product lets me look around first, login rises as a sheet only when I do something that needs an account. The title says what for. After it, that thing opens. If I close it, I am where I was; if I was already in and only an optional step was left, I stay logged in.
- R11: When there is no connection, what I typed stays and I can try again.
- R12: When something is loading, a second tap does nothing. Going back or closing still works, and the answer that comes later is ignored.
- R13: When my phone is in Spanish I read Spanish. In any other language I read English.
- R14: When I open the app without an account, I see the welcome: the product's visual on top, login below, which rises into place. If the product allows it, "Look around first" skips it.
- R15: When the keyboard opens, the form stays whole and glides over the visual, up to the phone's clock if it has to. Android says the keyboard is there once it is open, so there the form moves right after it.
- R16: When my phone asks for less motion, the visual stays still. The kit's `DriftWall` tests this one.
- R20: When I go to another step, the old one fades while the new one slides in, and the panel glides to its new height. Going back slides the other way. The keyboard stays open between two steps with a field, and leaves at once when the next one has none. After the first step the form is a little tighter, so the keyboard does not change its spacing. On a wide screen the form is beside the visual: the steps fade and slide, and nothing else moves. If my phone asks for less motion, nothing glides.

## Coming in phase 3, with real accounts

- R17: When I close the app and open it again, I am still logged in.
- R18: When I have already seen the welcome, I do not see it again unless I log out.
- R19: When I log out or delete my account, this phone forgets my session.

## Coming in phase 5

- R8: When I come back after logging out with it on, I see my name and enter with my face or fingerprint. If it fails, I can get a code.

## Later

- R10: When passwords are on and I forget mine, a code logs me in and a new password is optional. When they are off, no screen mentions them.

## What each product decides

| Piece | Mentu |
|---|---|
| Visual on top | The moving wall: cards with initials and a job, and cards with a question. No names, no photos |
| Headline | "Talk to someone who has the job you want" / "Habla con alguien que ya tiene el trabajo que quieres" |
| Look around first | Yes |
| What asks for login | Book |
| Title of the sheet | "Log in to book with {name}" / "Entra para reservar con {name}" |
| Its accounts | Its own Supabase project |

R9, R13, R14 and R18 depend on the product, so each product also tests them in its own login feature.

## Out

- Login with Apple, with a phone number or with a password.
- One account for several products. The same email in two products is two accounts.

## Decisions

- The visual is decoration. Nothing people need to read goes there, because it disappears with the keyboard and the sheet does not have it.
- One idea on top, no slides to swipe: the space is small.
- The texts of the steps live here, not in each product, because they are the same everywhere.
- Google and face or fingerprint have a switch each, so a product can ship without the ones that are still pretend.
- The sheet does not say "You'll come right back here", as the prototype did: after it, what they asked for opens.
- The block never touches Supabase. It receives the service from the product, so it can be tested with a pretend one.
- One Supabase project per product, because each has different users and a mistake in one must not reach another.
