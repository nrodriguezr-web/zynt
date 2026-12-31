import { useEffect, useEffectEvent, useReducer } from 'react';

import { reduce, RESEND_SECONDS, start, userOf, type Flow, type FlowEvent, type Job, type LoginUser } from './flow';
import type { AuthPort, AuthResult, LoginSwitches } from './port';

const SECOND = 1000;

async function make(auth: AuthPort, job: Job, { email, code, password }: Pick<Flow, 'email' | 'code' | 'password'>): Promise<AuthResult> {
  const calls: Record<Job, () => Promise<AuthResult> | undefined> = {
    google: () => auth.google(),
    sendCode: () => auth.sendCode(email),
    checkCode: () => auth.checkCode(email, code),
    password: () => auth.password?.(email, password),
    savePassword: () => auth.savePassword?.(password),
    addDevice: () => auth.addDevice(),
    device: () => auth.device(),
  };
  try {
    return (await calls[job]()) ?? { type: 'failed' };
  } catch {
    return { type: 'failed' };
  }
}

/** Runs the flow: makes the call it asks for, counts the seconds and says when someone is in. auth has to stay the same between renders. */
export function useLogin(auth: AuthPort, { google, device }: LoginSwitches, onDone: (user: LoginUser) => void) {
  // shown stays on the last step when it is done, so a sheet that is sliding away does not go blank.
  const [{ now, shown }, send] = useReducer(
    (was: { now: Flow; shown: Flow }, event: FlowEvent) => {
      const next = reduce(was.now, event, { passwords: false, google, device });
      return next === was.now ? was : { now: next, shown: next.step === 'done' ? was.shown : next };
    },
    null,
    () => ({ now: start(null), shown: start(null) }),
  );

  const { busy, email, code, password } = now;
  useEffect(() => {
    if (!busy) return;
    let wanted = true; // the person may have left meanwhile
    void make(auth, busy, { email, code, password }).then((result) => wanted && send(result));
    return () => void (wanted = false);
  }, [auth, busy, email, code, password]);

  // By the clock, not by the ticks: the phone stops them while the person is in their email looking for the code.
  const waiting = now.wait > 0;
  useEffect(() => {
    if (!waiting) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const passed = Math.floor((Date.now() - last) / SECOND);
      last += passed * SECOND;
      for (let i = 0; i < Math.min(passed, RESEND_SECONDS); i += 1) send({ type: 'second' });
    }, SECOND / 2);
    return () => clearInterval(timer);
  }, [waiting]);

  const user = userOf(now);
  const finish = useEffectEvent(() => user && onDone(user));
  const done = now.step === 'done';
  useEffect(() => {
    if (done) finish();
  }, [done]);

  return { state: shown, send, user };
}
