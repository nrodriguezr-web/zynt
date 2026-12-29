import { toHomeView } from './home.adapter';
import { NO_FILTERS, START, toggle, type Filters, type HomeState } from './home.filter';
import { loadHome } from './home.source';

const data = loadHome();
type Pick = Partial<Omit<HomeState, 'filters'>> & { filters?: Partial<Filters> };
const run = (state: Pick, lang: 'es' | 'en' = 'es') =>
  toHomeView(data, { ...START, ...state, filters: { ...NO_FILTERS, ...state.filters } }, lang);
const total = (state: Pick) => run({ ...state, shown: 1000 }).cards.length;

it('R1: every word must match, in both languages, without accents or capitals', () => {
  expect(total({})).toBe(180);
  expect(total({ query: 'boston consulting' })).toBe(3);
  expect(total({ query: 'cientifica datos' })).toBe(2);
  expect(total({ query: 'Científica  DATOS' })).toBe(2);
  expect(total({ query: 'astronauta' })).toBe(0);
});

it('R2: an industry keeps only its mentors and renames the list', () => {
  expect(total({ industry: 'consulting' })).toBe(30);
  expect(total({ industry: 'tech' })).toBe(46);
  expect(run({ industry: 'consulting' }, 'es').title).toBe('Mentores de consultoría');
  expect(run({ industry: 'consulting' }, 'en').title).toBe('Consulting mentors');
  expect(run({}).title).toBe('Mentores para ti');
  expect(run({ query: 'nubank', industry: 'tech' }).title).toBe('Mentores para “nubank”');
  expect(run({ industry: 'tech' }).count).toBe('46 mentores');
});

it('R3: filters add up with the search and the industry, and are counted', () => {
  expect(total({ filters: { level: ['Early career'] } })).toBe(55);
  expect(total({ filters: { price: 60000 } })).toBe(53);
  expect(total({ filters: { free: true } })).toBe(144);
  expect(total({ filters: { english: true } })).toBe(162);
  expect(total({ filters: { help: ['Case interviews'], price: 100000 } })).toBe(12);
  expect(total({ industry: 'tech', query: 'nubank', filters: { level: ['Senior'] } })).toBe(1);
  expect(run({ filters: { help: ['Career plan'], level: ['Senior', 'Manager'], free: true } }).filterCount).toBe(4);
});

it('R3: two topics widen the list, and price picks only one', () => {
  expect(total({ filters: { help: ['Career plan', 'Choose an industry'] } })).toBe(79);
  expect(run({ filters: { help: ['Career plan', 'Choose an industry'] } }).apply).toBe('Ver 79 mentores');
  expect(toggle(NO_FILTERS, 'price', '60000').price).toBe(60000);
  expect(toggle({ ...NO_FILTERS, price: 60000 }, 'price', '100000').price).toBe(100000);
  expect(toggle({ ...NO_FILTERS, price: 60000 }, 'price', 'any').price).toBeNull();
  const price = run({}).areas.find((a) => a.key === 'price');
  expect(price?.pickOne).toBe(true);
  expect(run({ filters: { price: 100000 } }, 'en').areas.find((a) => a.key === 'price')?.options.filter((o) => o.checked).map((o) => o.label)).toEqual(['Up to $100k']);
});

it('R4: every filter that is on becomes a chip that names what it removes', () => {
  const view = run({ filters: { help: ['Career plan'], price: 60000, english: true } });
  expect(view.chips.map((c) => [c.area, c.option, c.text])).toEqual([
    ['help', 'Career plan', 'Plan de carrera'],
    ['price', '60000', 'Hasta $60k'],
    ['english', 'english', 'Habla inglés'],
  ]);
  expect(view.chips[0]?.label).toBe('Quitar Plan de carrera');
  expect(run({}).chips).toEqual([]);
});

it('R5: banners show only while nobody is searching or filtering', () => {
  expect(run({}).banners).toHaveLength(6);
  expect(run({ query: 'a' }).banners).toEqual([]);
  expect(run({ filters: { free: true } }).banners).toEqual([]);
  expect(run({ industry: 'tech' }).banners).toHaveLength(6);
});

it('R6: the first banner scrolls to the list, the second opens Guidance, the rest filter', () => {
  expect(run({}).banners.map((b) => b.action)).toEqual([
    'scrollToList', 'openGuidance', { help: 'Case interviews' }, { level: 'Early career' }, { help: 'Career switch' }, { help: 'Salary negotiation' },
  ]);
  expect(run({}).banners[0]?.tone).toBe('app');
});

it('R7: a topic that is filtered comes first on the card', () => {
  const plain = run({ query: 'mariana costa' }).cards[0];
  expect(plain?.tags.map((t) => t.label)).toEqual(['Entender el cargo', 'Plan de carrera']);
  const view = run({ query: 'mariana costa', filters: { help: ['Choose an industry'] } }).cards[0];
  expect(view?.tags).toEqual([{ label: 'Elegir industria', matched: true }, { label: 'Entender el cargo', matched: false }]);
});

it('R8: it shows 30 and says how many are left', () => {
  const view = run({});
  expect(view.cards).toHaveLength(30);
  expect(view.more).toBe('Ver más (quedan 150)');
  expect(run({ shown: 60 }).cards).toHaveLength(60);
  expect(run({ shown: 180 }).more).toBeNull();
  expect(run({ industry: 'consulting' }).more).toBeNull();
});

it('R9: no match is empty, and an unmatchable option stays listed but off', () => {
  expect(run({ query: 'astronauta' }).empty).toBe(true);
  expect(run({}).empty).toBe(false);
  expect(run({ query: 'astronauta' }).count).toBe('0 mentores');
  const options = run({ query: 'astronauta' }).areas.flatMap((a) => a.options).filter((o) => !o.checked);
  expect(options.every((o) => o.disabled && o.count === 0)).toBe(true);
});

it('R10: the same list reads in English or Spanish, and prices read $55.000', () => {
  const es = run({ query: 'mariana costa' }, 'es').cards[0];
  const en = run({ query: 'mariana costa' }, 'en').cards[0];
  expect(es?.meta).toBe('São Paulo · 3 años');
  expect(en?.meta).toBe('São Paulo · 3 yrs');
  expect([es?.price, en?.price]).toEqual(['$55.000', '$55.000']);
  expect(en?.label).toBe('Mariana Costa, Assistant Brand Manager at AB InBev, São Paulo, $55.000 for 30 minutes');
  expect(run({}, 'en').title).toBe('Mentors for you');
  expect(run({ query: 'astronauta' }, 'en').words.emptyTitle).toBe('No mentors match that');
  expect(run({}, 'en').industries[1]?.label).toBe('Consulting');
});
