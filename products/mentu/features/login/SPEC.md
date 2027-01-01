# Login

Purpose: let people look at mentors before asking them for an account, and ask for it when they book.

The steps of the login are the shared ones: `packages/blocks/src/login/SPEC.md`. Here is only what Mentu decides.

## Rules

- R1: When I open Home, Sessions or You without an account, I see the welcome: a wall of jobs and questions on top, login below. Logging in or "Mirar primero" fades it away and shows the app.
- R2: When I book without an account, login rises as a sheet that says who the session is with. After it, Book opens.
- R3: When I close the sheet, I am where I was. If I was already in and only an optional step was left, I stay logged in.
- R4: When I open Book from its address without an account, I see the welcome. Logging in fades it away and shows Book. "Mirar primero" takes me to Home.
- R5: When my phone is in Spanish I read Spanish. In any other language I read English.

## Out

- Staying logged in after closing the app, logging out and deleting the account: phase 3 of the shared login.
- Pages for the terms and the privacy policy. The welcome names them, and they do not open yet.

## Decisions

- The service is a pretend one: it lets anyone in and sends no email. Google and face or fingerprint are pretend too. Their switches are in `login.source.ts`, and go off before real people use Mentu.
- The wall has initials and jobs, never names or photos.
- The app forgets everything when it closes, so the welcome shows every time.
