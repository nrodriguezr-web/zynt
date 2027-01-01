// Login flow. Pure logic: no screen, no network, no timers.
//
// reduce(flow, event, config) returns the next state.
// busy names the call to make now. use-login.ts makes it on the AuthPort and sends back its result as an event.
import type { AuthResult } from './port';

export const CODE_LENGTH = 6;
export const RESEND_SECONDS = 60; // Supabase refuses a second code before this
export const MIN_PASSWORD = 8;

export type Step = 'welcome' | 'email' | 'code' | 'name' | 'device' | 'back' | 'password' | 'newPassword' | 'done';
export type Problem = 'email' | 'code' | 'password' | 'short' | 'device' | 'offline' | 'failed';
export type Job = 'google' | 'sendCode' | 'checkCode' | 'password' | 'savePassword' | 'addDevice' | 'device';

export interface Flow {
  step: Step;
  email: string;
  name: string;
  code: string;
  password: string;
  error: Problem | null;
  busy: Job | null;
  /** Seconds until another code can be asked for. */
  wait: number;
  /** Came from "forgot it". */
  resetting: boolean;
  /** Face or fingerprint is on. */
  device: boolean;
  /** Face or fingerprint was already offered once. Never insist. */
  asked: boolean;
}

export interface FlowConfig {
  passwords: boolean;
  google: boolean;
  device: boolean;
}

/** What this phone remembers of someone who was here before. */
export interface Known {
  email?: string;
  name?: string;
  device?: boolean;
  asked?: boolean;
}

export type FlowEvent =
  | { type: 'type'; field: 'email' | 'name' | 'code' | 'password'; value: string }
  | { type: 'useEmail' | 'usePassword' | 'back' | 'otherAccount' | 'second' }
  | { type: 'google' | 'sendCode' | 'emailMeACode' | 'forgot' | 'retryCode' | 'saveName' | 'skipName' }
  | { type: 'logIn' | 'savePassword' | 'keepCodes' | 'turnOnDevice' | 'notNow' | 'useDevice' }
  | AuthResult;

export const start = (known: Known | null): Flow => ({
  step: known?.device ? 'back' : 'welcome',
  email: known?.email ?? '',
  name: known?.name ?? '',
  code: '',
  password: '',
  error: null,
  busy: null,
  wait: 0,
  resetting: false,
  device: Boolean(known?.device),
  asked: Boolean(known?.asked),
});

export const isEmail = (text: string) => /^\S+@\S+\.\S{2,}$/.test(text.trim());

export interface LoginUser {
  name: string;
  email: string;
}

/** Who is in, from the moment the service says yes: the steps after that are optional. */
export const userOf = (s: Flow): LoginUser | null =>
  ['name', 'device', 'newPassword', 'done'].includes(s.step) ? { name: s.step === 'name' ? '' : s.name, email: s.email } : null;

const go = (s: Flow, step: Step, more: Partial<Flow> = {}): Flow => ({ ...s, step, error: null, busy: null, ...more });
const call = (s: Flow, busy: Job): Flow => ({ ...s, busy, error: null });
const fail = (s: Flow, error: Problem): Flow => ({ ...s, busy: null, error });

/** Signed in. Offer face or fingerprint once, if the phone has it. */
const signedIn = (s: Flow, config: FlowConfig, more: Partial<Flow> = {}): Flow => {
  const next = { ...s, code: '', password: '', resetting: false, ...more };
  return go(next, config.device && !next.device && !next.asked ? 'device' : 'done');
};

const BEFORE: Partial<Record<Step, Step>> = { email: 'welcome', code: 'email', password: 'code' };
/** While something is loading these wait: a second tap, and typing over what was just sent. */
const ONE_AT_A_TIME: FlowEvent['type'][] = ['type', 'google', 'sendCode', 'logIn', 'savePassword', 'turnOnDevice', 'useDevice', 'emailMeACode', 'forgot'];

export function reduce(s: Flow, e: FlowEvent, config: FlowConfig): Flow {
  if (s.busy && ONE_AT_A_TIME.includes(e.type)) return s;
  switch (e.type) {
    // Moving
    case 'useEmail': return go(s, 'email', { code: '' });
    case 'usePassword': return config.passwords ? go(s, 'password', { password: '' }) : s;
    case 'back': return go(s, BEFORE[s.step] ?? s.step, { code: '', resetting: false });
    case 'otherAccount': return start(null);

    // Typing
    case 'type': {
      if (e.field !== 'code') return { ...s, [e.field]: e.value, error: null };
      const code = e.value.replace(/\D/g, '').slice(0, CODE_LENGTH);
      const next = { ...s, code, error: null };
      return code.length === CODE_LENGTH ? call(next, 'checkCode') : next; // the last digit sends it
    }
    case 'second': return s.wait > 0 ? { ...s, wait: s.wait - 1 } : s;

    // Google
    case 'google': return config.google ? call(s, 'google') : s;
    case 'googleOk': return signedIn(s, config, { name: e.name || s.name, email: e.email || s.email });

    // Code by email. One door for new and returning people.
    case 'sendCode':
      if (s.step !== 'email') return s; // the field that is leaving can still send
      return isEmail(s.email) ? call({ ...s, email: s.email.trim() }, 'sendCode') : fail(s, 'email');
    // The old code goes, so trying again after losing the connection asks for a new one.
    case 'emailMeACode': return call({ ...s, code: '', resetting: false }, 'sendCode');
    case 'forgot': return call({ ...s, code: '', resetting: true }, 'sendCode');
    case 'retryCode': return s.code.length === CODE_LENGTH && !s.busy ? call(s, 'checkCode') : s; // after losing the connection
    case 'codeSent': return go(s, 'code', { code: '', wait: RESEND_SECONDS });
    case 'codeOk':
      if (s.resetting) return go(s, 'newPassword', { code: '', password: '', name: e.name || s.name });
      return e.isNew ? go(s, 'name', { code: '' }) : signedIn(s, config, { name: e.name || s.name });
    case 'codeBad': return fail(s, 'code');

    // First name, new accounts only
    case 'saveName': return s.step !== 'name' ? s : signedIn(s, config, { name: s.name.trim() });
    case 'skipName': return signedIn(s, config, { name: '' });

    // Password, optional. Its two screens are not built: see PLAN.md, "Later".
    case 'logIn': return s.password ? call(s, 'password') : fail(s, 'password');
    case 'passwordOk': return signedIn(s, config, { name: e.name || s.name });
    case 'passwordBad': return fail(s, 'password');
    case 'savePassword': return s.password.length < MIN_PASSWORD ? fail(s, 'short') : call(s, 'savePassword');
    case 'passwordSaved': case 'keepCodes': return signedIn(s, config);

    // Face or fingerprint
    case 'turnOnDevice': return call(s, 'addDevice');
    case 'deviceAdded': return go(s, 'done', { device: true, asked: true });
    case 'notNow': return go(s, 'done', { asked: true });
    case 'useDevice': return call(s, 'device');
    case 'deviceOk': return go(s, 'done', { name: e.name || s.name });
    case 'deviceBad': return fail(s, 'device');

    // Any call
    case 'cancelled': return { ...s, busy: null }; // they closed the Google or face window: not an error
    case 'offline': return fail(s, 'offline');
    case 'failed': return fail(s, 'failed');
  }
}
