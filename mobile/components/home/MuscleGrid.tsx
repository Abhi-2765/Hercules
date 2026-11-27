import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  type ImageSourcePropType,
} from 'react-native';
import Card from '../ui/Card';
import { theme } from '../../theme';

export type WeeklyMuscleKey =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Legs';

export type WeeklyMuscle = {
  name: WeeklyMuscleKey;
  trained: boolean;
};

type Props = {
  muscles: WeeklyMuscle[];
};

const MUSCLE_IMAGES: Record<WeeklyMuscleKey, ImageSourcePropType> = {
  Chest: require('../../assets/muscles/chest.jpg'),
  Back: require('../../assets/muscles/back.jpg'),
  Shoulders: require('../../assets/muscles/shoulders.jpg'),
  Biceps: require('../../assets/muscles/biceps.jpg'),
  Triceps: require('../../assets/muscles/triceps.jpg'),
  Legs: require('../../assets/muscles/legs.jpg'),
};

export default function MuscleGrid({ muscles }: Props) {
  const trainedCount = muscles.filter((m) => m.trained).length;

  return (
    <Card>
      <View style={styles.titleRow}>
        <Text style={styles.title}>This Week</Text>
        <Text style={styles.count}>
          <Text style={styles.countDone}>{trainedCount}</Text> / {muscles.length}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {muscles.map((m) => (
          <View
            key={m.name}
            style={[styles.tile, m.trained && styles.tileTrained]}
          >
            <View style={styles.imageWrap}>
              <Image
                source={MUSCLE_IMAGES[m.name]}
                style={[styles.image, !m.trained && styles.imageUntrained]}
                resizeMode="cover"
              />
            </View>
            <Text
              style={[styles.name, m.trained && styles.nameTrained]}
              numberOfLines={1}
            >
              {m.name}
            </Text>
          </View>
        ))}
      </ScrollView>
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
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
  },
  count: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  countDone: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  tile: {
    width: 78,
    paddingTop: 6,
    paddingBottom: 8,
    paddingHorizontal: 6,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    gap: 6,
  },
  tileTrained: {
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surfaceActive,
  },
  imageWrap: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.sm,
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceRaised,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageUntrained: {
    opacity: 0.4,
  },
  name: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.medium,
    fontSize: 11,
  },
  nameTrained: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
  },
});
