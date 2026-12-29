import { labelOf, languageOf, money, phoneLanguage, plain, say, WORDS } from './text';

it('R10: Spanish phones read Spanish and any other phone reads English', () => {
  expect(languageOf('es-CO')).toBe('es');
  expect(languageOf('es')).toBe('es');
  expect(languageOf('en-US')).toBe('en');
  expect(languageOf('pt-BR')).toBe('en');
  expect(languageOf(undefined)).toBe('en');
  const read = jest.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions');
  read.mockReturnValue({ locale: 'es-MX' } as Intl.ResolvedDateTimeFormatOptions);
  expect(phoneLanguage()).toBe('es');
  read.mockRestore();
});

it('writes prices as $55.000 and fills the holes of a text', () => {
  expect(money(55000)).toBe('$55.000');
  expect(money(1200000)).toBe('$1.200.000');
  expect(say(WORDS.es?.showMany ?? '', { n: 79 })).toBe('Ver 79 mentores');
  expect(labelOf('Career plan', 'es')).toBe('Plan de carrera');
  expect(labelOf('Nope', 'en')).toBe('Nope');
});

it('ignores accents and capitals', () => {
  expect(plain('Científica DE Datos')).toBe('cientifica de datos');
  expect(plain('L\'Oréal L’Oréal')).toBe('loreal loreal');
});

it('has every text in both languages', () => {
  expect(Object.keys(WORDS.es ?? {}).sort()).toEqual(Object.keys(WORDS.en ?? {}).sort());
});
