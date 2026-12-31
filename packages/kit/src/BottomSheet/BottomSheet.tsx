import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { iconSize, line, radius, space } from '@lab/tokens';

import { Icon } from '../Icon/Icon';
import { useReducedMotion } from '../internal/motion';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
  closeLabel?: string;
  full?: boolean;
}

const GRAB_WIDTH = 40;
const GRAB_HEIGHT = 4;

/** A panel that rises over the screen for one short task. actions stay pinned at the bottom. full is tall and edge to edge, for content that scrolls on its own. */
export function BottomSheet({ open, title, onClose, children, actions, closeLabel = 'Close', full }: BottomSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  return (
    <Modal animationType={reduced ? 'none' : 'slide'} onRequestClose={onClose} transparent visible={open}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Pressable accessible={false} onPress={onClose} style={[styles.scrim, { backgroundColor: colors.scrim }]} />
        <View accessibilityViewIsModal style={[styles.card, full && styles.tall, { backgroundColor: colors.page, paddingBottom: space.lg + insets.bottom }]}>
          <View style={[styles.grab, { backgroundColor: colors.borderStrong }]} />
          <View style={[styles.head, full && styles.tallHead]}>
            <View style={styles.title}>
              <Text variant="displayLg" heading>{title}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={[styles.close, { backgroundColor: colors.surfaceStrong }]}>
              <Icon name="close" size={iconSize.md} />
            </Pressable>
          </View>
          {full ? (
            <View style={[styles.panes, { borderColor: colors.hairline }]}>{children}</View>
          ) : (
            <ScrollView keyboardShouldPersistTaps="handled" style={styles.body} contentContainerStyle={styles.content}>
              {children}
            </ScrollView>
          )}
          {full && actions ? <View style={styles.tallFoot}>{actions}</View> : actions}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  card: { width: '100%', maxWidth: space.column, maxHeight: '92%', alignSelf: 'center', gap: space.lg, paddingHorizontal: space.base, paddingTop: space.sm, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  tall: { height: '88%', gap: 0, paddingHorizontal: 0 },
  tallHead: { padding: space.base },
  tallFoot: { paddingHorizontal: space.base, paddingTop: space.base },
  panes: { flex: 1, minHeight: 0, borderTopWidth: line.thin, borderBottomWidth: line.thin },
  grab: { width: GRAB_WIDTH, height: GRAB_HEIGHT, borderRadius: radius.full, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  title: { flex: 1, minWidth: 0 },
  close: { width: space.size40, height: space.size40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  body: { flexGrow: 0, flexShrink: 1 },
  content: { gap: space.base },
});
