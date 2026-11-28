import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  type ImageSourcePropType,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../ui/Card';
import { theme } from '../../theme';

export type WeeklyMuscleKey =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Legs'
  | 'Core'
  | 'Forearms'
  | 'Cardio';

export type WeeklyMuscle = {
  name: WeeklyMuscleKey;
  trained: boolean;
};

type Props = {
  muscles: WeeklyMuscle[];
  title?: string;
  weekLabel?: string;
  onPrevWeek?: () => void;
  onNextWeek?: () => void;
  canNextWeek?: boolean;
};

const MUSCLE_IMAGES: Partial<Record<WeeklyMuscleKey, ImageSourcePropType>> = {
  Chest: require('../../assets/muscles/chest.jpg'),
  Back: require('../../assets/muscles/back.jpg'),
  Shoulders: require('../../assets/muscles/shoulders.jpg'),
  Biceps: require('../../assets/muscles/biceps.jpg'),
  Triceps: require('../../assets/muscles/triceps.jpg'),
  Legs: require('../../assets/muscles/legs.jpg'),
  Core: require('../../assets/muscles/abs.jpg'),
  Forearms: require('../../assets/muscles/forearms.jpg'),
};

export default function MuscleGrid({
  muscles,
  title = 'This Week',
  weekLabel,
  onPrevWeek,
  onNextWeek,
  canNextWeek = false,
}: Props) {
  const trainedCount = muscles.filter((m) => m.trained).length;
  const rows: WeeklyMuscle[][] = [];
  for (let i = 0; i < muscles.length; i += 3) {
    rows.push(muscles.slice(i, i + 3));
  }

  return (
    <Card>
      <View style={styles.titleRow}>
        <View style={styles.weekNav}>
          {onPrevWeek && (
            <Pressable
              onPress={onPrevWeek}
              hitSlop={8}
              style={({ pressed }) => [
                styles.navBtn,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Previous week"
            >
              <Ionicons
                name="chevron-back"
                size={16}
                color={theme.colors.textPrimary}
              />
            </Pressable>
          )}
          <View>
            <Text style={styles.title}>{title}</Text>
            {weekLabel ? (
              <Text style={styles.weekLabel}>{weekLabel}</Text>
            ) : null}
          </View>
          {onNextWeek && (
            <Pressable
              onPress={onNextWeek}
              disabled={!canNextWeek}
              hitSlop={8}
              style={({ pressed }) => [
                styles.navBtn,
                !canNextWeek && styles.navBtnDisabled,
                pressed && canNextWeek && styles.pressed,
              ]}
              accessibilityLabel="Next week"
            >
              <Ionicons
                name="chevron-forward"
                size={16}
                color={theme.colors.textPrimary}
              />
            </Pressable>
          )}
        </View>
        <Text style={styles.count}>
          <Text style={styles.countDone}>{trainedCount}</Text> / {muscles.length}
        </Text>
      </View>

      <View style={styles.grid}>
        {rows.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((m) => (
              <View
                key={m.name}
                style={[styles.tile, m.trained && styles.tileTrained]}
              >
                <View style={styles.imageWrap}>
                  {MUSCLE_IMAGES[m.name] ? (
                    <Image
                      source={MUSCLE_IMAGES[m.name]}
                      style={[styles.image, !m.trained && styles.imageUntrained]}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.iconFallback}>
                      <Ionicons
                        name="pulse"
                        size={26}
                        color={
                          m.trained
                            ? theme.colors.accent
                            : theme.colors.textSecondary
                        }
                      />
                    </View>
                  )}
                </View>
                <Text
                  style={[styles.name, m.trained && styles.nameTrained]}
                  numberOfLines={1}
                >
                  {m.name}
                </Text>
              </View>
            ))}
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
  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  navBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  pressed: {
    opacity: 0.75,
  },
  weekLabel: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.medium,
    fontSize: 11,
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
  grid: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  tile: {
    flex: 1,
    paddingTop: 8,
    paddingBottom: 10,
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
  iconFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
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
