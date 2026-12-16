import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { colors, fontSize } from '@/components/theme';

// Временен екран. Списъкът със състезания идва в точка 1.3.
export default function MyRaces() {
  return (
    <Screen centered>
      <Text style={styles.text}>Още нямаш състезания.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: fontSize.large, color: colors.textMuted, textAlign: 'center' },
});
