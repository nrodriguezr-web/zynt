import type { Palette } from '@lab/tokens';

const NAME = { orange: 'Orange', blue: 'Blue', green: 'Green', purple: 'Purple', aqua: 'Aqua', red: 'Red', yellow: 'Yellow', neutral: 'Neutral' } as const;

/** LAB's category families. One category keeps its tone everywhere. */
export type Category = keyof typeof NAME;
export type CategoryText = `cat${(typeof NAME)[Category]}Text`;

export const softOf = (colors: Palette, tone: Category) => colors[`cat${NAME[tone]}Soft` as const];
export const lineOf = (colors: Palette, tone: Category) => colors[`cat${NAME[tone]}Line` as const];
export const textToneOf = (tone: Category): CategoryText => `cat${NAME[tone]}Text` as const;
