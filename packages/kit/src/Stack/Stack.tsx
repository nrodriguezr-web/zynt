import type { ReactNode } from 'react';
import { View } from 'react-native';

import { space } from '@lab/tokens';

export type Gap = 'xs' | 'sm' | 'md' | 'base' | 'lg' | 'xl';

export interface StackProps {
  children: ReactNode;
  gap?: Gap;
}

/** Puts things one under the other with an even gap. */
export function Stack({ children, gap = 'base' }: StackProps) {
  return <View style={{ gap: space[gap] }}>{children}</View>;
}
