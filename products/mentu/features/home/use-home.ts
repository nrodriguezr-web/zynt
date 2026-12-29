import { useMemo } from 'react';

import { toHomeView } from './home.adapter';
import { loadHome } from './home.source';

export function useHome() {
  return useMemo(() => toHomeView(loadHome()), []);
}
