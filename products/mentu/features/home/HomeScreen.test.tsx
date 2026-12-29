import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { HomeScreen } from './HomeScreen';

const mockPush = jest.fn();
const mockStop = jest.fn();
const mockFocused = jest.fn(() => true);
const mockListen = jest.fn<() => void, [string, () => void]>(() => mockStop);
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useNavigation: () => ({ addListener: mockListen, isFocused: mockFocused }),
}));

const locale = (name: string) => jest.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ locale: name } as Intl.ResolvedDateTimeFormatOptions);
afterEach(() => {
  jest.restoreAllMocks();
  mockPush.mockClear();
  mockListen.mockClear();
});

const type = (words: string) => fireEvent.changeText(screen.getByLabelText('Busca mentores por cargo, empresa o habilidad'), words);

it('R1: the list narrows as I type', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  expect(screen.getByText('180 mentores')).toBeTruthy();
  await type('boston consulting');
  expect(screen.getByText('3 mentores')).toBeTruthy();
  expect(screen.getByText('Mentores para “boston consulting”')).toBeTruthy();
});

it('R2: tapping an industry shows only its mentors and renames the list', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  await fireEvent.press(screen.getByRole('tab', { name: 'Consultoría' }));
  expect(screen.getByText('Mentores de consultoría')).toBeTruthy();
  expect(screen.getByText('30 mentores')).toBeTruthy();
});

it('R3: filters add up, the Filters button counts them and the sheet shows the result', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  await fireEvent.press(screen.getByRole('button', { name: 'Todos los filtros' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /Plan de carrera/ }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /Elegir industria/ }));
  expect(screen.getByText('Ver 79 mentores')).toBeTruthy();
  await fireEvent.press(screen.getByText('Ver 79 mentores'));
  expect(screen.getByRole('button', { name: 'Todos los filtros, 2 activos' })).toBeTruthy();
  expect(screen.getByText('79 mentores')).toBeTruthy();
});

it('R4: a filter shows as a chip that removes itself, and "Borrar todo" removes them all', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  await fireEvent.press(screen.getByText('Gana tu entrevista de caso'));
  expect(screen.getByRole('button', { name: 'Quitar Entrevistas de caso' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Quitar Entrevistas de caso' }));
  expect(screen.queryByRole('button', { name: 'Quitar Entrevistas de caso' })).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Todos los filtros' }));
  await fireEvent.press(screen.getByRole('tab', { name: 'Disponibilidad' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /Libre mañana/ }));
  await fireEvent.press(screen.getByRole('tab', { name: 'Idioma' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /Habla inglés/ }));
  await fireEvent.press(screen.getByText(/^Ver \d+ mentores$/));
  expect(screen.getAllByRole('button', { name: /^Quitar / })).toHaveLength(2);
  await fireEvent.press(screen.getByText('Borrar todo'));
  expect(screen.queryAllByRole('button', { name: /^Quitar / })).toHaveLength(0);
});

it('R5: banners go away while I search or filter and come back after', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  expect(screen.getByText('Habla con quien ya está ahí')).toBeTruthy();
  await type('ana');
  expect(screen.queryByText('Habla con quien ya está ahí')).toBeNull();
  await type('');
  expect(screen.getByText('Habla con quien ya está ahí')).toBeTruthy();
});

it('R6: the first banner goes to the list, the second opens Guidance, the others turn on a filter', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  await fireEvent.press(screen.getByText('Habla con quien ya está ahí'));
  expect(mockPush).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('¿No sabes por dónde empezar?'));
  expect(mockPush).toHaveBeenCalledWith('/guidance');
  await fireEvent.press(screen.getByText('Consigue tu primer empleo'));
  expect(screen.getByRole('button', { name: 'Quitar Inicio de carrera' })).toBeTruthy();
  expect(screen.getByText('55 mentores')).toBeTruthy();
});

it('R7: the topic I filter by comes first on the cards', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  await type('mariana costa');
  await fireEvent.press(screen.getByRole('button', { name: 'Todos los filtros' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /Elegir industria/ }));
  await fireEvent.press(screen.getByText('Ver 1 mentor'));
  const card = screen.getByRole('button', { name: /^Mariana Costa/ });
  expect(card).toHaveTextContent(/Elegir industria.*Entender el cargo/);
});

it('R8: it shows 30 mentors and "Ver más" adds 30', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  expect(screen.getAllByRole('button', { name: /^.+ en .+, .+, \$/ })).toHaveLength(30);
  await fireEvent.press(screen.getByText('Ver más (quedan 150)'));
  expect(screen.getAllByRole('button', { name: /^.+ en .+, .+, \$/ })).toHaveLength(60);
  expect(screen.getByText('Ver más (quedan 120)')).toBeTruthy();
});

it('R9: when nothing matches it says so and clears everything', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  await type('astronauta');
  expect(screen.getByText('Ningún mentor coincide')).toBeTruthy();
  await fireEvent.press(screen.getByText('Borrar búsqueda y filtros'));
  expect(screen.getByText('180 mentores')).toBeTruthy();
  expect(screen.getByText('Mentores para ti')).toBeTruthy();
});

it('R10: a Spanish phone reads Spanish and every other phone reads English', async () => {
  locale('es-CO');
  const spanish = await render(<HomeScreen />);
  expect(screen.getByText('Mentores para ti')).toBeTruthy();
  expect(screen.getByText('Ver más (quedan 150)')).toBeTruthy();
  await spanish.unmount();
  locale('fr-FR');
  await render(<HomeScreen />);
  expect(screen.getByText('Mentors for you')).toBeTruthy();
  expect(screen.getByText('Companies are real. Mentors, prices and times are sample data.')).toBeTruthy();
});

it('R11: tapping Inicio on Home takes the list back to the top', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  expect(mockListen).toHaveBeenCalledWith('tabPress', expect.any(Function));
  const press = mockListen.mock.calls[0]?.[1];
  // The phone's scroll view is a mock that remembers what it was told to do.
  const { scrollTo } = (jest.requireActual('react-native') as { ScrollView: { prototype: { scrollTo: jest.Mock } } }).ScrollView.prototype;
  scrollTo.mockClear();
  await act(async () => press?.());
  expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: true });
  // Coming back from another tab is not a tap on the current one.
  scrollTo.mockClear();
  mockFocused.mockReturnValueOnce(false);
  await act(async () => press?.());
  expect(scrollTo).not.toHaveBeenCalled();
});

it('R12: the heart opens Saved and a mentor opens its own screen', async () => {
  locale('es-CO');
  await render(<HomeScreen />);
  await fireEvent.press(screen.getByRole('button', { name: 'Mentores guardados' }));
  expect(mockPush).toHaveBeenLastCalledWith('/saved');
  await fireEvent.press(screen.getByRole('button', { name: /^Mariana Costa/ }));
  expect(mockPush).toHaveBeenLastCalledWith('/mentor/mariana-costa');
});
