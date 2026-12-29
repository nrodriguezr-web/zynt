import type { ThemeName } from '@lab/tokens';

export interface ProductConfig {
  name: string;
  slug: string;
  theme: ThemeName;
  /** The folders in features/. verify checks that both lists match. */
  features: string[];
}

export const defineProduct = (config: ProductConfig): ProductConfig => config;
