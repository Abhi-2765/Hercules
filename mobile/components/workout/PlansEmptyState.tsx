import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SectionHeader from '../ui/SectionHeader';
import PresetCard from './PresetCard';
import { presets } from '../../data/presets';
import type { Preset } from '../../data/presets';
import { theme } from '../../theme';

type Props = {
  onPresetPress: (preset: Preset) => void;
};

export default function PlansEmptyState({ onPresetPress }: Props) {
  return (
    <View>
      <View style={styles.message}>
        <View style={styles.circle}>
          <Ionicons name="document-text-outline" size={36} color={theme.colors.textSecondary} />
        </View>
        <Text style={styles.title}>No plans yet</Text>
        <Text style={styles.subtitle}>Create your first plan to get started</Text>
      </View>

      <View style={styles.presets}>
        <SectionHeader label="Or start from a blueprint" count={presets.length} />
        {presets.map((preset) => (
          <PresetCard
            key={preset.id}
            preset={preset}
            onPress={() => onPresetPress(preset)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'center', paddingVertical: 40 },
  circle: {
    width: 80,
    height: 80,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
    marginTop: theme.space.md,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    textAlign: 'center',
    marginTop: theme.space.xs,
    maxWidth: 260,
  },
  presets: { gap: 12 },
});