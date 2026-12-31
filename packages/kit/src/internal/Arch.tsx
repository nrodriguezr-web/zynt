import Svg, { Path } from 'react-native-svg';

import { useTheme } from './theme';

const ARCH = 'M4 32V16a13 13 0 0 1 26 0v16h-7V17a6 6 0 0 0-12 0v15z';

/** The mark beside an app's name, in the app's color. */
export function Arch({ size }: { size: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 34 34">
      <Path d={ARCH} fill={colors.app} />
    </Svg>
  );
}
