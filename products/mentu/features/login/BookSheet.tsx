import { LoginSheet } from '@zynt/blocks';

import { useBookSheet } from './use-login';

/** The login that rises when someone without an account wants to book. It lives once, over the whole app. */
export function BookSheet() {
  const sheet = useBookSheet();
  if (!sheet) return null;
  return <LoginSheet key={sheet.id} {...sheet.login} open={sheet.open} title={sheet.title} onDone={sheet.onDone} onClose={sheet.onClose} />;
}
