import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { colors, fontSize } from '@/components/theme';

// Временен екран. Полето за 6-цифрения код идва в точка 2.2.
export default function Join() {
  return (
    <Screen centered>
      <Text style={styles.text}>Тук ще въвеждаш 6-цифрения код на пункта.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: fontSize.large, color: colors.textMuted, textAlign: 'center' },
});
