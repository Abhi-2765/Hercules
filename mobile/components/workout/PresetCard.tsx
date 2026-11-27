import { View, Text, Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../ui/Card';
import type { Preset } from '../../data/presets';
import { theme } from '../../theme';

type Props = {
  preset: Preset;
  onPress: () => void;
};

export default function PresetCard({ preset, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      <Card>
        <View style={styles.row}>
          <View style={styles.icon}>
            <Ionicons name="layers-outline" size={20} color={theme.colors.accent} />
          </View>
          <View style={styles.text}>
            <Text style={styles.name} numberOfLines={1}>
              {preset.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {preset.description}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.space.md },
  icon: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  name: { color: theme.colors.textPrimary, fontFamily: theme.fonts.semiBold, fontSize: 18 },
  meta: { color: theme.colors.textSecondary, fontFamily: theme.fonts.regular, fontSize: 13, marginTop: 2 },
});