import { View, Text, ScrollView, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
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

function MuscleOutlineIcon({
  muscle,
  color,
}: {
  muscle: WeeklyMuscleKey;
  color: string;
}) {
  switch (muscle) {
    case 'Chest':
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 7.5C4 6 6 5 9 5.5C10.5 5.8 11.5 6.8 12 8C12.5 6.8 13.5 5.8 15 5.5C18 5 20 6 20 7.5V12.5C20 14.5 17.5 16 14 16C12.8 16 12.2 15.2 12 14.3C11.8 15.2 11.2 16 10 16C6.5 16 4 14.5 4 12.5V7.5Z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path
            d="M12 8V14.3"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'Back':
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 6L9 5L12 8L15 5L19 6L17 13L14.5 19H9.5L7 13L5 6Z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path
            d="M12 8V19"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'Shoulders':
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Circle cx={6.5} cy={9.5} r={3.2} stroke={color} strokeWidth={1.6} />
          <Circle cx={17.5} cy={9.5} r={3.2} stroke={color} strokeWidth={1.6} />
          <Path
            d="M9.5 8.5C10.8 7.8 13.2 7.8 14.5 8.5"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <Path
            d="M5 13.5L6.5 18M19 13.5L17.5 18"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'Biceps':
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6 17C5 14 5.5 10.5 8 8.5C9.5 7.3 11.5 7.5 12.5 8.8C13.8 7.5 16.5 7.8 17.5 10C18.5 12.2 17 15.5 14 17H6Z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path
            d="M9.5 12.5C10.5 11.2 12.8 11.2 13.8 12.5"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'Triceps':
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M8 5H14L16 11L13.5 19H9.5L8 12V5Z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path
            d="M11 8.5V14.5M13.5 10.5L11 13"
            stroke={color}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'Legs':
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7 4H17L16 12L17.5 20H14L12.5 13H11.5L10 20H6.5L8 12L7 4Z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
}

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
        {muscles.map((m) => {
          const iconColor = m.trained
            ? theme.colors.accent
            : theme.colors.textSecondary;
          return (
            <View
              key={m.name}
              style={[styles.tile, m.trained && styles.tileTrained]}
            >
              <MuscleOutlineIcon muscle={m.name} color={iconColor} />
              <Text
                style={[styles.name, m.trained && styles.nameTrained]}
                numberOfLines={1}
              >
                {m.name}
              </Text>
            </View>
          );
        })}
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
    width: 72,
    height: 76,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 6,
  },
  tileTrained: {
    backgroundColor: theme.colors.surfaceActive,
    borderColor: theme.colors.accent,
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
