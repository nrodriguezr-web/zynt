// Every limit that changes a layout lives here, and the whole kit shares it. No component has its own.
// There are two layouts: the phone's, which a tablet also uses, and the wide one.

/** The widest that content gets. On a larger screen it stays this wide, centered. */
export const COLUMN = 560;
/** From here two halves fit side by side. */
export const WIDE = 900;

/** Height left above the keyboard, in the phone's layout. Up to SHORT things get tighter; up to TINY only what people came to do stays. */
export const SHORT = 540;
export const TINY = 415;

/** Height that a visual needs to carry a headline, and to carry the brand. */
export const FITS_HEADLINE = 260;
export const FITS_BRAND = 118;
