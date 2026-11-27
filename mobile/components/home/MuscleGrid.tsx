import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../ui/Card';
import { theme } from '../../theme';

type Muscle = { name: string; trained: boolean };

type Props = {
  muscles: Muscle[];
};

export default function MuscleGrid({ muscles }: Props) {
  const trainedCount = muscles.filter((m) => m.trained).length;

  return (
    <Card>
      <View style={styles.titleRow}>
        <View style={styles.titleLeft}>
          <Text style={styles.title}>Weekly Completion</Text>
        </View>
        <Text style={styles.count}>
          <Text style={styles.countDone}>{trainedCount}</Text> / {muscles.length} TRAINED
        </Text>
      </View>

      <View style={styles.grid}>
        {muscles.map((m) => (
          <View key={m.name} style={[styles.item, !m.trained && styles.itemRest]}>
            <View style={styles.itemLeft}>
              <View style={[styles.dot, m.trained && styles.dotTrained]} />
              <Text style={[styles.name, !m.trained && styles.nameRest]}>
                {m.name.toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.status, m.trained && styles.statusTrained]}>
              {m.trained ? 'TRAINED' : 'REST'}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.space.md,
  },
  titleLeft: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
  title: { color: theme.colors.textPrimary, fontFamily: theme.fonts.semiBold, fontSize: 18 },
  count: { color: theme.colors.textSecondary, fontFamily: theme.fonts.bold, fontSize: 12, letterSpacing: 0.5 },
  countDone: { color: theme.colors.accent, fontFamily: theme.fonts.bold, fontSize: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: theme.space.sm },
  item: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: theme.minTapHeight + 4,
    backgroundColor: theme.colors.surfaceRaised,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 12,
  },
  itemRest: { backgroundColor: theme.colors.background },
  itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.surfaceHigh },
  dotTrained: { backgroundColor: theme.colors.accent },
  name: { color: theme.colors.textPrimary, fontFamily: theme.fonts.semiBold, fontSize: 14, letterSpacing: 0.5 },
  nameRest: { color: theme.colors.textSecondary },
  status: { color: theme.colors.textSecondary, fontFamily: theme.fonts.bold, fontSize: 10, letterSpacing: 0.8 },
  statusTrained: { color: theme.colors.accent },
});