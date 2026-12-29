import { useNavigation, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { ScreenHandle } from '@lab/kit';

import { phoneLanguage, type BannerAction } from '../../shared/text';
import { toHomeView } from './home.adapter';
import { NO_FILTERS, PAGE, START, toggle, type Filters, type HomeState } from './home.filter';
import { loadHome } from './home.source';

type TabEvents = { isFocused: () => boolean; addListener: (event: 'tabPress', listener: () => void) => () => void };

export function useHome() {
  const router = useRouter();
  const navigation = useNavigation() as unknown as TabEvents;
  const screen = useRef<ScreenHandle>(null);
  const data = useMemo(loadHome, []);
  const lang = useMemo(phoneLanguage, []);
  const [state, setState] = useState<HomeState>(START);
  const [sheet, setSheet] = useState(false);
  const view = useMemo(() => toHomeView(data, state, lang), [data, state, lang]);

  // R11: the tab bar says when Inicio is pressed. Coming from another tab keeps the place in the list.
  useEffect(() => navigation.addListener('tabPress', () => {
    if (navigation.isFocused()) screen.current?.scrollToTop();
  }), [navigation]);

  const change = (next: Partial<HomeState>) => setState((s) => ({ ...s, shown: PAGE, ...next }));
  const filter = (make: (f: Filters) => Filters) => setState((s) => ({ ...s, shown: PAGE, filters: make(s.filters) }));
  const open = (path: string) => router.push(path as never);

  return {
    view,
    screen,
    sheet,
    openSheet: () => setSheet(true),
    closeSheet: () => setSheet(false),
    query: state.query,
    industry: state.industry,
    search: (query: string) => change({ query }),
    pickIndustry: (industry: string) => change({ industry }),
    toggle: (area: string, option: string) => filter((f) => toggle(f, area, option)),
    remove: (area: string, option: string) => filter((f) => toggle(f, area, option)),
    clearFilters: () => filter(() => NO_FILTERS),
    clearAll: () => change({ query: '', industry: 'foryou', filters: NO_FILTERS }),
    more: () => setState((s) => ({ ...s, shown: s.shown + PAGE })),
    banner: (action: BannerAction) => {
      if (action === 'scrollToList') screen.current?.scrollToMark('list');
      else if (action === 'openGuidance') open('/guidance');
      else if ('help' in action) filter((f) => (f.help.includes(action.help) ? f : toggle(f, 'help', action.help)));
      else filter((f) => (f.level.includes(action.level) ? f : toggle(f, 'level', action.level)));
    },
    openSaved: () => open('/saved'),
    openMentor: (id: string) => open(`/mentor/${id}`),
  };
}
