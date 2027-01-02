import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Keyboard, Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { iconSize, line, radius, space } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { clip } from '../internal/clip';
import { useKeyboardOver } from '../internal/keyboard';
import { useFade, useGlide } from '../internal/motion';
import { Pane, Swap } from '../internal/Swap';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
  closeLabel?: string;
  onBack?: () => void;
  backLabel?: string;
  step?: number;
  full?: boolean;
}

const GRAB_WIDTH = 40;
const GRAB_HEIGHT = 4;
/** How much of the screen it may take, and how much it takes when it is full. */
const MOST = 0.92;
const FULL = 0.88;

/** A panel that rises over the screen for one short task. actions stay pinned at the bottom. onBack puts an arrow before the title, for a task with steps; Android's own back uses it too. Change step to go from one to the next: higher comes from the right, lower from the left. full is tall and edge to edge, for content that scrolls on its own. */
export function BottomSheet({ open, title, onClose, children, actions, closeLabel = 'Close', onBack, backLabel = 'Back', step = 0, full }: BottomSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [room, setRoom] = useState(window.height);
  const [card, setCard] = useState<number | null>(null);
  // It stays until it has slid away.
  const [gone, setGone] = useState(!open);
  if (open && gone) setGone(false);

  // It ends in the room for the phone's home bar. With the keyboard open that part stays behind it.
  const lift = Math.max(0, useKeyboardOver(room) - insets.bottom);
  const most = Math.min(room * MOST, room - insets.top - lift);
  const place = useGlide(!open ? room : card === null ? null : room - card - lift, window.height, () => setGone(!open));
  const dim = useFade(open);
  useEffect(() => (open ? () => Keyboard.dismiss() : undefined), [open]);

  return (
    <Modal animationType="none" onRequestClose={onBack ?? onClose} transparent visible={open || !gone}>
      <View aria-hidden={!open} testID="sheet-room" onLayout={(e) => setRoom(e.nativeEvent.layout.height)} style={[styles.fill, clip, { pointerEvents: open ? 'auto' : 'none' }]}>
        <Animated.View style={[styles.scrim, { backgroundColor: colors.scrim, opacity: dim }]}>
          <Pressable accessible={false} onPress={onClose} style={styles.fill} />
        </Animated.View>
        <Animated.View testID="sheet-lift" style={[styles.lift, { transform: [{ translateY: place }] }]}>
          <View
            accessibilityViewIsModal
            testID="sheet-card"
            onLayout={(e) => setCard(e.nativeEvent.layout.height)}
            style={[styles.card, { maxHeight: most, backgroundColor: colors.page, paddingBottom: space.lg + insets.bottom }, full && [styles.tall, { height: room * FULL }]]}
          >
            {/* More page under it: while it glides, its end can be above the end of the screen. */}
            <View style={[styles.under, { height: room, backgroundColor: colors.page }]} />
            <View style={[styles.grab, { backgroundColor: colors.borderStrong }]} />
            {/* What it says stays while it slides away, even if the screen has already let go of it. */}
            <Pane live={open}>
              <View style={[styles.head, full && styles.tallHead]}>
                <View style={styles.words}>
                  <Swap step={step} style={styles.row}>
                    {onBack ? <Round icon="chevronLeft" label={backLabel} onPress={onBack} /> : null}
                    <View style={styles.words}>
                      <Text variant="displayLg" heading>{title}</Text>
                    </View>
                  </Swap>
                </View>
                <Round icon="close" label={closeLabel} onPress={onClose} />
              </View>
              {full ? (
                <View style={[styles.panes, { borderColor: colors.hairline }]}>{children}</View>
              ) : (
                <ScrollView keyboardShouldPersistTaps="handled" style={styles.body}>
                  <Swap step={step} style={styles.content}>{children}</Swap>
                </ScrollView>
              )}
              {full && actions ? <View style={styles.tallFoot}>{actions}</View> : actions}
            </Pane>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

function Round({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.round, { backgroundColor: colors.surfaceStrong }]}>
      <Icon name={icon} size={iconSize.md} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  lift: { position: 'absolute', top: 0, right: 0, left: 0, pointerEvents: 'box-none' },
  card: { width: '100%', maxWidth: space.column, alignSelf: 'center', gap: space.lg, paddingHorizontal: space.base, paddingTop: space.sm, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  under: { position: 'absolute', top: '50%', right: 0, left: 0 },
  tall: { gap: 0, paddingHorizontal: 0 },
  tallHead: { padding: space.base },
  tallFoot: { paddingHorizontal: space.base, paddingTop: space.base },
  panes: { flex: 1, minHeight: 0, borderTopWidth: line.thin, borderBottomWidth: line.thin },
  grab: { width: GRAB_WIDTH, height: GRAB_HEIGHT, borderRadius: radius.full, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  words: { flex: 1, minWidth: 0 },
  round: { width: space.size40, height: space.size40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  // Edge to edge, so what slides sideways is not cut at the gutters.
  body: { flexGrow: 0, flexShrink: 1, marginHorizontal: -space.base },
  content: { gap: space.base, paddingHorizontal: space.base },
});
