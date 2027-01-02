import type { AuthPort } from './port';

const DELAY = 700;
const later = <T>(result: T) => new Promise<T>((done) => setTimeout(() => done(result), DELAY));

/**
 * A stand-in for the real service, to try every screen. Nothing leaves the phone, and it lets anyone in.
 * Code 000000 is wrong. An email with "offline" loses the connection. An email it already saw is not new.
 */
export function pretendAuth(): AuthPort {
  const seen = new Set<string>();
  return {
    google: () => later({ type: 'googleOk', name: 'Laura', email: 'laura@email.com' }),
    sendCode: (email) => later({ type: email.includes('offline') ? 'offline' : 'codeSent' }),
    checkCode: (email, code) => {
      if (code === '000000') return later({ type: 'codeBad' });
      const isNew = !seen.has(email);
      seen.add(email);
      return later({ type: 'codeOk', isNew });
    },
    addDevice: () => later({ type: 'deviceAdded' }),
    device: () => later({ type: 'deviceOk' }),
  };
}
