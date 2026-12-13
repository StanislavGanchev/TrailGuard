import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from './theme';

type Props = {
  children: ReactNode;
  // Превъртане за дълги форми; списъците (FlatList) превъртат сами и не го ползват.
  scroll?: boolean;
  // Центрира съдържанието вертикално (вход, празни екрани).
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
};

// Основата на всеки екран: безопасна зона (изрезът на камерата, лентата за навигация)
// и еднакви отстъпи. SafeAreaView добавя отстъп само там, където екранът се застъпва
// с тези зони, затова под заглавна лента не се получава двоен отстъп.
export function Screen({ children, scroll = false, centered = false, style }: Props) {
  const contentStyle = [styles.content, centered && styles.centered, style];

  return (
    <SafeAreaView style={styles.safe}>
      {scroll ? (
        <ScrollView contentContainerStyle={contentStyle} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={contentStyle}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: spacing.md, gap: spacing.md },
  centered: { justifyContent: 'center' },
});
