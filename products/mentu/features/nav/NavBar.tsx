import { useRouter } from 'expo-router';

import { TabBar, type IconName } from '@lab/kit';

import { phoneLanguage, WORDS } from '../../shared/text';

/** The part of the tab navigator that the bar uses. */
export interface NavBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  emitter: { emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
  navigateToTab: (key: string) => void;
}

const TABS: { route: string; word: string; icon: IconName }[] = [
  { route: 'index', word: 'tabHome', icon: 'home' },
  { route: 'sessions', word: 'tabSessions', icon: 'calendar' },
  { route: 'you', word: 'tabYou', icon: 'user' },
];

export function NavBar({ state, emitter, navigateToTab }: NavBarProps) {
  const router = useRouter();
  const words = WORDS[phoneLanguage()];
  const current = state.routes[state.index]?.name ?? 'index';
  const press = (name: string) => {
    const target = state.routes.find((route) => route.name === name)?.key;
    if (!target) return;
    // Sent for the current tab too: Home listens to it to go back to the top.
    const event = emitter.emit({ type: 'tabPress', target, canPreventDefault: true });
    if (name !== current && !event.defaultPrevented) navigateToTab(target);
  };
  return (
    <TabBar
      items={TABS.map((tab) => ({ key: tab.route, label: words[tab.word] ?? '', icon: tab.icon }))}
      current={current}
      onPress={press}
      label="Mentu"
      orb={{ label: words.askGuidance ?? '', onPress: () => router.push('/guidance') }}
    />
  );
}
