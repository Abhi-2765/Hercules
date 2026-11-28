import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../ui/Card';
import { theme } from '../../theme';

type Props = {
  year: number;
  month: number;
  completedDays: number[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onDayPress?: (date: Date) => void;
};

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function buildWeeks(year: number, month: number): (number | null)[][] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

export default function MonthCalendar({
  year,
  month,
  completedDays,
  onPrevMonth,
  onNextMonth,
  onDayPress,
}: Props) {
  const now = new Date();
  const isCurrentMonth =
    year === now.getFullYear() && month === now.getMonth();
  const today = now.getDate();
  const monthLabel = new Date(year, month, 1).toLocaleString('default', {
    month: 'long',
    year: year === now.getFullYear() ? undefined : 'numeric',
  });
  const weeks = buildWeeks(year, month);

  const done = completedDays.length;

  return (
    <Card>
      <View style={styles.titleRow}>
        <View style={styles.monthNav}>
          <Pressable
            onPress={onPrevMonth}
            hitSlop={8}
            style={({ pressed }) => [
              styles.navBtn,
              pressed && styles.pressed,
            ]}
            accessibilityLabel="Previous month"
          >
            <Ionicons
              name="chevron-back"
              size={18}
              color={theme.colors.textPrimary}
            />
          </Pressable>
          <Text style={styles.title}>{monthLabel}</Text>
          <Pressable
            onPress={onNextMonth}
            disabled={isCurrentMonth}
            hitSlop={8}
            style={({ pressed }) => [
              styles.navBtn,
              isCurrentMonth && styles.navBtnDisabled,
              pressed && !isCurrentMonth && styles.pressed,
            ]}
            accessibilityLabel="Next month"
          >
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.colors.textPrimary}
            />
          </Pressable>
        </View>
        <Text style={styles.progress}>
            <Text style={styles.progressDone}>
                {done} <Text style={styles.dayText}>Days</Text>
            </Text>
        </Text>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAYS.map((d, i) => (
          <Text key={i} style={styles.weekday}>
            {d}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.weekRow}>
            {week.map((day, di) => {
              if (day === null) return <View key={di} style={styles.cell} />;
              const isDone = completedDays.includes(day);
              const isToday = isCurrentMonth && day === today;
              const isFuture = isCurrentMonth && day > today;
              const cellContent = (
                <Text
                  style={[
                    styles.dayText,
                    isFuture && styles.dayTextFuture,
                    (isDone || isToday) && styles.dayTextDark,
                  ]}
                >
                  {day}
                </Text>
              );

              if (!isFuture && onDayPress) {
                return (
                  <Pressable
                    key={di}
                    onPress={() =>
                      onDayPress(new Date(year, month, day, 12, 0, 0))
                    }
                    style={({ pressed }) => [
                      styles.cell,
                      styles.cellFilled,
                      isDone && styles.cellDone,
                      isToday && !isDone && styles.cellToday,
                      isToday && isDone && styles.cellTodayDone,
                      pressed && styles.pressed,
                    ]}
                  >
                    {cellContent}
                  </Pressable>
                );
              }

              return (
                <View
                  key={di}
                  style={[
                    styles.cell,
                    styles.cellFilled,
                    isFuture && styles.cellFuture,
                    isDone && styles.cellDone,
                    isToday && !isDone && styles.cellToday,
                    isToday && isDone && styles.cellTodayDone,
                  ]}
                >
                  {cellContent}
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: theme.colors.accent }]} />
          <Text style={styles.legendText}>COMPLETED</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: theme.colors.surfaceHigh }]} />
          <Text style={styles.legendText}>REST</Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.swatch,
              {
                backgroundColor: theme.colors.surfaceRaised,
                borderWidth: 1,
                borderColor: theme.colors.border,
              },
            ]}
          />
          <Text style={styles.legendText}>UPCOMING</Text>
        </View>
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
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  navBtn: {
    width: 30,
    height: 30,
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
  title: { color: theme.colors.textPrimary, fontFamily: theme.fonts.semiBold, fontSize: 18 },
  progress: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  progressDone: { color: theme.colors.accent, fontFamily: theme.fonts.bold, fontSize: 18 },
  weekRow: { flexDirection: 'row', gap: theme.space.sm },
  weekday: {
    flex: 1,
    textAlign: 'center',
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    marginBottom: theme.space.sm,
  },
  grid: { gap: theme.space.sm },
  cell: { flex: 1, aspectRatio: 1 },
  cellFilled: {
    backgroundColor: theme.colors.surfaceHigh,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFuture: {
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cellDone: { backgroundColor: theme.colors.accent },
  cellToday: { backgroundColor: theme.colors.textPrimary },
  cellTodayDone: {
    borderWidth: 1.5,
    borderColor: theme.colors.textPrimary,
  },
  dayText: { color: theme.colors.textSecondary, fontFamily: theme.fonts.semiBold, fontSize: 14 },
  dayTextFuture: { color: '#4A4A4A' },
  dayTextDark: { color: theme.colors.textOnAccent, fontFamily: theme.fonts.bold },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    marginTop: theme.space.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 2 },
  legendText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  pressed: { opacity: 0.75 },
});