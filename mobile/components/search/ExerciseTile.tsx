import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Exercise } from '../../data/exercises';
import { theme } from '../../theme';

type Props = {
  exercise: Exercise;
  onPress: () => void;
};

export default function ExerciseTile({ exercise, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <View style={styles.image}>
        <Ionicons name="barbell-outline" size={36} color={theme.colors.textSecondary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {exercise.name}
        </Text>
        <Text style={styles.muscle}>{exercise.muscle.toUpperCase()}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: '48.5%',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    padding: theme.space.sm,
  },
  pressed: { opacity: 0.8 },
  image: {
    aspectRatio: 1,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { padding: theme.space.sm },
  name: { color: theme.colors.textPrimary, fontFamily: theme.fonts.semiBold, fontSize: 15 },
  muscle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 4,
  },
});