import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';

type Props = {
  label: string;
  count?: number;
};

export default function SectionHeader({ label, count }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      {count !== undefined && (
        <View style={styles.badge}>
          <Text style={styles.count}>{count}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 1,
  },
  badge: {
    backgroundColor: theme.colors.surfaceRaised,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  count: { color: theme.colors.textSecondary, fontFamily: theme.fonts.semiBold, fontSize: 12 },
});