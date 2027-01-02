import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/** How much of something this tall the keyboard covers, when it goes down to the bottom of the screen. An iPhone says it before the keyboard moves; Android, once it is open. */
export function useKeyboardOver(height: number): number {
  const [top, setTop] = useState<number | null>(null);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const open = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', ({ endCoordinates }) => setTop(endCoordinates.screenY || null));
    const close = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setTop(null));
    return () => {
      open.remove();
      close.remove();
    };
  }, []);
  // Where the window itself shrinks for the keyboard, nothing is covered and this is 0.
  return top === null ? 0 : Math.max(0, height - top);
}
