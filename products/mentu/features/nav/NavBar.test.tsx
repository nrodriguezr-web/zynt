import { fireEvent, render, screen } from '@testing-library/react-native';

import { NavBar } from './NavBar';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

const locale = (name: string) => jest.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ locale: name } as Intl.ResolvedDateTimeFormatOptions);
const routes = ['index', 'sessions', 'you'].map((name) => ({ key: `${name}-1`, name }));
const emit = jest.fn(() => ({ defaultPrevented: false }));
const navigateToTab = jest.fn();
const show = (index: number) => render(<NavBar state={{ index, routes }} emitter={{ emit }} navigateToTab={navigateToTab} />);

beforeEach(() => {
  jest.clearAllMocks();
  locale('es-CO');
});
afterEach(() => jest.restoreAllMocks());

it.each([[0, 'Inicio'], [1, 'Sesiones'], [2, 'Tú']])('R1: the bar marks where I am (%i, %s)', async (index, name) => {
  await show(index);
  expect(screen.getAllByRole('tab')).toHaveLength(3);
  expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(name);
});

it('R1: another tab opens, and the current one only says it was tapped', async () => {
  await show(0);
  await fireEvent.press(screen.getByRole('tab', { name: 'Tú' }));
  expect(navigateToTab).toHaveBeenCalledWith('you-1');
  navigateToTab.mockClear();
  await fireEvent.press(screen.getByRole('tab', { name: 'Inicio' }));
  expect(emit).toHaveBeenLastCalledWith({ type: 'tabPress', target: 'index-1', canPreventDefault: true });
  expect(navigateToTab).not.toHaveBeenCalled();
});

it('R2: the Orb opens Guidance', async () => {
  await show(0);
  await fireEvent.press(screen.getByRole('button', { name: 'Preguntarle a Guía' }));
  expect(mockPush).toHaveBeenCalledWith('/guidance');
});

it('R5: the bar reads English on a phone that is not in Spanish', async () => {
  locale('fr-FR');
  await show(0);
  expect(screen.getAllByRole('tab').map((tab) => tab.props['aria-label'] ?? tab.props.accessibilityLabel)).toEqual(['Home', 'Sessions', 'You']);
});
