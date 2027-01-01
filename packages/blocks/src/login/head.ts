import type { Flow, Step } from './flow';
import { fill, type LoginWords } from './words';

export interface Head {
  title: string;
  text?: string;
  /** What the arrow back says. Without it the step has no way back. */
  back?: string;
}

/** The title of each step, and what goes under it. */
export function headOf(s: Flow, w: LoginWords): Head {
  const heads: Partial<Record<Step, Head>> = {
    email: { title: w.emailTitle, text: w.emailText, back: w.back },
    code: { title: w.codeTitle, text: fill(w.codeText, { email: s.email }), back: w.changeEmail },
    name: { title: w.nameTitle, text: w.nameText },
    device: { title: w.deviceTitle, text: w.deviceText },
  };
  return heads[s.step] ?? { title: w.title };
}

const ORDER: Step[] = ['welcome', 'email', 'code', 'name', 'device'];
/** Its place in the login, so going forward and going back do not look the same. */
export const placeOf = (s: Flow) => Math.max(0, ORDER.indexOf(s.step));

/** What went wrong and what to do next, if something did. */
export function problemOf(s: Flow, w: LoginWords): string | undefined {
  if (!s.error) return undefined;
  return { email: w.errEmail, code: w.errCode, password: w.errPassword, short: w.passwordHint, device: w.errDevice, offline: w.errOffline, failed: w.errFailed }[s.error];
}
