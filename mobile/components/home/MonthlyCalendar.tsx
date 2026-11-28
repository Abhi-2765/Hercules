import { View, Text, StyleSheet } from 'react-native';
import Card from '../ui/Card';
import { theme } from '../../theme';

type Props = {
  completedDays: number[];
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

export default function MonthCalendar({ completedDays }: Props) {
  const now = new Date();
  const today = now.getDate();
  const month = now.toLocaleString('default', { month: 'long' });
  const weeks = buildWeeks(now.getFullYear(), now.getMonth());

  const done = completedDays.length;

  return (
    <Card>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{month}</Text>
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
              const isToday = day === today;
              const isFuture = day > today;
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
                  <Text
                    style={[
                      styles.dayText,
                      isFuture && styles.dayTextFuture,
                      (isDone || isToday) && styles.dayTextDark,
                    ]}
                  >
                    {day}
                  </Text>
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
});