import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import type { Exercise } from '../../data/exercises';
import { MUSCLE_IMAGES } from '../../lib/muscleImages';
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
      <View style={styles.imageWrap}>
        <Image
          source={MUSCLE_IMAGES[exercise.muscle]}
          style={styles.image}
          resizeMode="cover"
        />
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
  imageWrap: {
    aspectRatio: 1,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: { padding: theme.space.sm },
  name: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 15,
  },
  muscle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 4,
  },
});
