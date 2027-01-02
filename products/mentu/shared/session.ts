import { useSyncExternalStore } from 'react';

export interface User {
  name: string;
  email: string;
}
/** Something that needs an account: who it is with, and what opens after the login. */
export interface Wish {
  who: string;
  then: () => void;
}
export interface Session {
  user: User | null;
  /** They chose to look around, or a link brought them inside: the welcome has nothing to add. */
  looking: boolean;
  /** The login sheet. It stays after it closes, so its words do not change while it slides away. */
  sheet: (Wish & { id: number; open: boolean }) | null;
}

// Only in memory: closing the app forgets it. Phase 3 of the login keeps it on the phone.
const EMPTY: Session = { user: null, looking: false, sheet: null };
let session = EMPTY;
const watchers = new Set<() => void>();
const change = (next: Partial<Session>) => {
  session = { ...session, ...next };
  watchers.forEach((tell) => tell());
};
const watch = (tell: () => void) => {
  watchers.add(tell);
  return () => void watchers.delete(tell);
};

export const getSession = () => session;
export const useSession = () => useSyncExternalStore(watch, getSession, getSession);

export const lookAround = () => change({ looking: true });
export const logIn = (user: User) => change({ user });
/** What closing the app does today. */
export const forget = () => change(EMPTY);

/** Does it now if they are logged in. If not, asks them to log in first. */
export function withAccount(wish: Wish): void {
  if (session.user) wish.then();
  else change({ sheet: { ...wish, id: (session.sheet?.id ?? 0) + 1, open: true } });
}

export function closeSheet(): void {
  if (session.sheet) change({ sheet: { ...session.sheet, open: false } });
}
