import { Image, StyleSheet } from 'react-native';

import { ButtonFrame } from '../internal/ButtonFrame';
import logo from './google-logo.png';

export interface GoogleButtonProps {
  children: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

// google-logo.png is Google's own file, untouched: fonts.gstatic.com/s/i/productlogos/googleg/v6. Never redraw it or change its colors.
/** The button to go on with Google, with Google's own logo. loading works as in Button. */
export function GoogleButton(props: GoogleButtonProps) {
  return <ButtonFrame {...props} variant="outline" fullWidth lead={() => <Image source={logo} accessible={false} testID="google-logo" style={styles.logo} />} />;
}

const styles = StyleSheet.create({
  logo: { width: 20, height: 20 },
});
