import { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ExerciseChart from '../components/history/ExerciseChart';
import MetricSheetModal from '../components/history/MetricSheetModal';
import ActionSheetModal from '../components/ui/ActionSheetModal';
import ConfirmModal from '../components/ui/ConfirmModal';
import PrimaryBtn from '../components/ui/PrimaryBtn';
import SecondaryBtn from '../components/ui/SecondaryBtn';
import {
  filterByRange,
  formatDelta,
  formatMetricValue,
  formatShortDate,
  getExerciseSessions,
  getMetricOptions,
  getMetricValue,
  RANGE_OPTIONS,
  type MetricKey,
  type RangeKey,
} from '../lib/exerciseAnalytics';
import {
  formatDuration,
  formatNumber,
  formatSetSummary,
  resolveExerciseTracking,
} from '../lib/exerciseTracking';
import { confirmOrStartSession } from '../lib/sessionGuard';
import { useAppDispatch, useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import {
  selectHistory,
  updateWorkoutRecord,
} from '../store/historySlice';
import { selectProfile } from '../store/profileSlice';
import { selectExercise, startSession } from '../store/sessionSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ExerciseAnalytics'>;

function formatMuscleLabel(muscle: string): string {
  if (!muscle) return '';
  return muscle.charAt(0).toUpperCase() + muscle.slice(1).toLowerCase();
}

export default function ExerciseAnalyticsScreen({ navigation, route }: Props) {
  const { exerciseName, muscle, preview = false } = route.params;
  const dispatch = useAppDispatch();
  const history = useAppSelector(selectHistory);
  const allExercises = useAppSelector(selectAllExercises);
  const activeSessionInStore = useAppSelector((state) => state.session.active);

  const { trackingType, distanceUnit } = useMemo(
    () => resolveExerciseTracking(exerciseName, allExercises),
    [exerciseName, allExercises],
  );

  const allSessions = useMemo(
    () =>
      getExerciseSessions(history, exerciseName, trackingType, distanceUnit),
    [history, exerciseName, trackingType, distanceUnit],
  );

  const hasWeightedSets = useMemo(
    () =>
      allSessions.some((s) =>
        s.sets.some((set) => (set.weight ?? 0) > 0),
      ),
    [allSessions],
  );

  const metricOptions = useMemo(
    () => getMetricOptions(trackingType, distanceUnit, hasWeightedSets),
    [trackingType, distanceUnit, hasWeightedSets],
  );

  const [metric, setMetric] = useState<MetricKey>(metricOptions[0].key);
  const [range, setRange] = useState<RangeKey>('1M');
  const [sheetVisible, setSheetVisible] = useState(false);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [showAllLogs, setShowAllLogs] = useState(!preview);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  useEffect(() => {
    setShowAllLogs(!preview);
  }, [preview]);

  useEffect(() => {
    if (!metricOptions.some((opt) => opt.key === metric)) {
      setMetric(metricOptions[0].key);
    }
  }, [metricOptions, metric]);

  const defaultRestSec = Number(useAppSelector(selectProfile).restSec) || 90;
  const [actionLog, setActionLog] = useState<{
    id: string;
    startedAt: number;
  } | null>(null);
  const [deleteLogId, setDeleteLogId] = useState<string | null>(null);

  function handleStartExercise() {
    confirmOrStartSession({
      activeSession: activeSessionInStore,
      nextLabel: exerciseName,
      dispatch,
      onGoToPending: (screen) => navigation.navigate(screen),
      onStartNew: () => {
        dispatch(
          startSession({
            planName: null,
            defaultRestSec,
            exercises: [
              {
                name: exerciseName,
                muscle: muscle.toUpperCase(),
                targetSets: 3,
                targetReps: '8-12',
                trackingType,
                distanceUnit,
                sets: [],
                completed: false,
              },
            ],
          }),
        );
        dispatch(selectExercise(0));
        navigation.navigate('ActiveExercise');
      },
    });
  }

  const sessions = useMemo(
    () => filterByRange(allSessions, range),
    [allSessions, range],
  );

  const metricMeta =
    metricOptions.find((m) => m.key === metric) ?? metricOptions[0];

  const allTimePeakId = useMemo(() => {
    if (allSessions.length === 0) return null;
    let best = allSessions[0];
    for (let i = 1; i < allSessions.length; i++) {
      const val = getMetricValue(allSessions[i], metric);
      const bestVal = getMetricValue(best, metric);
      if (metricMeta.lowerIsBetter) {
        if (val > 0 && (bestVal === 0 || val <= bestVal)) {
          best = allSessions[i];
        }
      } else if (val >= bestVal) {
        best = allSessions[i];
      }
    }
    return best.id;
  }, [allSessions, metric, metricMeta.lowerIsBetter]);

  const activeIdx =
    scrubIndex !== null && scrubIndex >= 0 && scrubIndex < sessions.length
      ? scrubIndex
      : sessions.length - 1;
  const activeSession = activeIdx >= 0 ? sessions[activeIdx] : undefined;
  const prevSession = activeIdx > 0 ? sessions[activeIdx - 1] : undefined;

  const heroValue = activeSession
    ? formatMetricValue(getMetricValue(activeSession, metric), metricMeta)
    : '—';
  const delta = activeSession
    ? formatDelta(
        getMetricValue(activeSession, metric),
        prevSession ? getMetricValue(prevSession, metric) : undefined,
        metricMeta,
      )
    : { text: 'No sessions logged yet', tone: 'neutral' as const };

  const reversedLogs = useMemo(() => [...sessions].reverse(), [sessions]);
  const visibleLogs = showAllLogs
    ? reversedLogs.slice(0, 5)
    : reversedLogs.slice(0, 3);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={styles.backBtn}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={theme.colors.textPrimary} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {exerciseName}
          </Text>
          <Text style={styles.headerMuscle}>{formatMuscleLabel(muscle)}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        scrollEnabled={!isScrubbing}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroRow}>
          <View style={styles.heroLeft}>
            <View style={styles.heroValueRow}>
              <Text style={styles.heroValue}>{heroValue}</Text>
              {activeSession && Boolean(metricMeta.unit) && (
                <Text style={styles.heroUnit}>{metricMeta.unit}</Text>
              )}
            </View>
            <View style={styles.deltaRow}>
              <Text
                style={[
                  styles.deltaText,
                  delta.tone === 'positive' && styles.deltaPositive,
                  delta.tone === 'negative' && styles.deltaNegative,
                ]}
              >
                {delta.text}
              </Text>
              {prevSession && (
                <Text style={styles.deltaSuffix}>since last session</Text>
              )}
            </View>
          </View>

          <Pressable
            onPress={() => setSheetVisible(true)}
            style={styles.metricPill}
            accessibilityLabel="Select metric"
          >
            <Text style={styles.metricPillText}>{metricMeta.label}</Text>
            <Ionicons
              name={sheetVisible ? 'chevron-up' : 'chevron-down'}
              size={15}
              color={theme.colors.textSecondary}
            />
          </Pressable>
        </View>

        <ExerciseChart
          sessions={sessions}
          metric={metric}
          unit={metricMeta.unit}
          isDuration={metricMeta.isDuration}
          lowerIsBetter={metricMeta.lowerIsBetter}
          activeIndex={scrubIndex}
          onActiveIndexChange={setScrubIndex}
          onScrubStateChange={setIsScrubbing}
        />

        <View style={styles.rangeRow}>
          {RANGE_OPTIONS.map((opt) => {
            const active = opt === range;
            return (
              <Pressable
                key={opt}
                onPress={() => {
                  setRange(opt);
                  setScrubIndex(null);
                }}
                style={[styles.rangeBtn, active && styles.rangeBtnActive]}
              >
                <Text
                  style={[styles.rangeText, active && styles.rangeTextActive]}
                >
                  {opt}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.logsSection}>
          <View style={styles.logsHeader}>
            <Text style={styles.logsTitle}>
              {showAllLogs ? 'All logs' : 'Recent logs'}
            </Text>
            <Text style={styles.logsCount}>
              {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
            </Text>
          </View>

          {visibleLogs.length === 0 ? (
            <View style={styles.emptyLogs}>
              <Text style={styles.emptyLogsText}>
                No logged sets for {exerciseName} in this range.
              </Text>
            </View>
          ) : (
            <View style={styles.logsList}>
              {visibleLogs.map((item) => {
                const isPr = item.id === allTimePeakId;
                const isExpanded = expandedLogId === item.id;
                return (
                  <View key={item.id} style={styles.logGroup}>
                    <Pressable
                      onPress={() =>
                        setExpandedLogId((prev) =>
                          prev === item.id ? null : item.id,
                        )
                      }
                      onLongPress={() =>
                        setActionLog({ id: item.id, startedAt: item.startedAt })
                      }
                      delayLongPress={300}
                      style={[
                        styles.logCard,
                        isExpanded && styles.logCardExpanded,
                      ]}
                    >
                      <View style={styles.logLeft}>
                        <Text style={styles.logBest}>
                          {formatSetSummary(
                            item.bestSet,
                            trackingType,
                            distanceUnit,
                          )}
                        </Text>
                        <Text style={styles.logMeta}>
                          {item.setCount} {item.setCount === 1 ? 'set' : 'sets'} ·{' '}
                          {trackingType === 'weight_reps'
                            ? `${formatNumber(item.metrics.volume)} kg volume`
                            : trackingType === 'reps_only'
                              ? `${item.metrics.totalReps} total reps`
                              : trackingType === 'duration'
                                ? `${formatDuration(item.metrics.totalTime)} total`
                                : `${formatNumber(item.metrics.totalDistance)} ${distanceUnit} total`}
                        </Text>
                      </View>

                      <View style={styles.logRight}>
                        <Text style={styles.logDate}>
                          {formatShortDate(item.startedAt)}
                        </Text>
                        <View style={styles.logBadges}>
                          {isPr && (
                            <View style={styles.prBadge}>
                              <Text style={styles.prBadgeText}>PR</Text>
                            </View>
                          )}
                          <Ionicons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={16}
                            color={theme.colors.textSecondary}
                          />
                        </View>
                      </View>
                    </Pressable>

                    {isExpanded && (
                      <View style={styles.setsList}>
                        {item.sets.map((set, idx) => (
                          <View key={idx} style={styles.loggedRow}>
                            <Text style={styles.loggedSetNum}>
                              SET {idx + 1}
                            </Text>
                            <Text style={styles.loggedVal}>
                              {formatSetSummary(set, trackingType, distanceUnit)}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          {!showAllLogs && (
            <SecondaryBtn
              title="View History"
              icon="time-outline"
              variant="dashed"
              onPress={() => setShowAllLogs(true)}
              style={styles.viewHistoryBtn}
            />
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryBtn
          title="Start Exercise"
          icon="play"
          onPress={handleStartExercise}
        />
      </View>

      <MetricSheetModal
        visible={sheetVisible}
        selected={metric}
        options={metricOptions}
        onSelect={setMetric}
        onClose={() => setSheetVisible(false)}
      />

      <ActionSheetModal
        visible={actionLog !== null}
        title={exerciseName}
        subtitle={actionLog ? formatShortDate(actionLog.startedAt) : undefined}
        onClose={() => setActionLog(null)}
        options={
          actionLog
            ? [
                {
                  label: 'Edit in Day Log',
                  icon: 'create-outline',
                  tone: 'accent',
                  onPress: () =>
                    navigation.navigate('DayLog', {
                      dateMs: actionLog.startedAt,
                    }),
                },
                {
                  label: 'Delete Exercise Log',
                  icon: 'trash-outline',
                  tone: 'danger',
                  onPress: () => setDeleteLogId(actionLog.id),
                },
              ]
            : []
        }
      />

      <ConfirmModal
        visible={deleteLogId !== null}
        title="Delete Exercise Log"
        message={`Remove this "${exerciseName}" log from your workout history?`}
        cancelText="Cancel"
        confirmText="Delete"
        onCancel={() => setDeleteLogId(null)}
        onConfirm={() => {
          if (deleteLogId) {
            const record = history.find((w) => w.id === deleteLogId);
            if (record) {
              const target = exerciseName.trim().toLowerCase();
              const remaining = record.exercises.filter(
                (ex) => ex.name.trim().toLowerCase() !== target,
              );
              dispatch(
                updateWorkoutRecord({ id: record.id, exercises: remaining }),
              );
            }
          }
          setDeleteLogId(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    height: 56,
    paddingHorizontal: theme.space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -6,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
    letterSpacing: -0.2,
  },
  headerMuscle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: theme.space.md,
    paddingBottom: theme.space.xl,
    gap: theme.space.md,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  heroLeft: {
    flex: 1,
  },
  heroValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  heroValue: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 40,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  heroUnit: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 20,
  },
  deltaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  deltaText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 13,
  },
  deltaPositive: {
    color: theme.colors.accent,
  },
  deltaNegative: {
    color: theme.colors.danger,
  },
  deltaSuffix: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: 6,
  },
  metricPillText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
  },
  rangeRow: {
    flexDirection: 'row',
    gap: theme.space.sm,
  },
  rangeBtn: {
    flex: 1,
    height: 42,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  rangeBtnActive: {
    backgroundColor: theme.colors.surfaceRaised,
    borderColor: theme.colors.border,
  },
  rangeText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    letterSpacing: 0.4,
  },
  rangeTextActive: {
    color: theme.colors.accent,
  },
  logsSection: {
    gap: theme.space.sm,
    marginTop: theme.space.xs,
  },
  logsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logsTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
  },
  logsCount: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
  logsList: {
    gap: theme.space.sm,
  },
  logGroup: {
    gap: 6,
  },
  logCard: {
    padding: theme.space.md,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logCardExpanded: {
    borderColor: theme.colors.accent,
  },
  logBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  setsList: {
    gap: 6,
    paddingLeft: theme.space.sm,
  },
  loggedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.space.md,
    paddingVertical: 12,
    backgroundColor: theme.colors.surfaceRaised,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  loggedSetNum: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    width: 56,
  },
  loggedRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
  },
  metricPair: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  loggedVal: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
  },
  loggedUnit: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  logLeft: {
    flex: 1,
    gap: 2,
  },
  logBest: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 16,
  },
  logMeta: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
  logRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  logDate: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
  prBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: theme.colors.surfaceActive,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  prBadgeText: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  emptyLogs: {
    paddingVertical: theme.space.lg,
    alignItems: 'center',
  },
  emptyLogsText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
  },
  viewHistoryBtn: {
    marginTop: theme.space.xs,
  },
  footer: {
    padding: theme.space.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
});
