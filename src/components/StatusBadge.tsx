import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, statusStyles, type RunnerStatusKind } from './theme';

type Props = {
  status: RunnerStatusKind;
};

// Етикет за статуса на бегач. Цветът никога не е единственият носител на смисъла:
// етикетът винаги има и текст, за да се чете и от хора, които не различават цветове.
export function StatusBadge({ status }: Props) {
  const style = statusStyles[status];

  return (
    <View
      style={[styles.badge, { backgroundColor: style.background }]}
      accessibilityLabel={style.label}
    >
      <Text style={[styles.text, { color: style.text }]}>{style.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: spacing.sm + spacing.xs,
    paddingVertical: spacing.xs,
  },
  text: { fontSize: fontSize.small, fontWeight: '700' },
});
