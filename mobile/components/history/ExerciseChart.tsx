import { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  PanResponder,
  StyleSheet,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Path, Line, Circle, G, Rect, Text as SvgText } from 'react-native-svg';
import {
  formatAxisDate,
  formatMetricValue,
  formatShortDate,
  getMetricValue,
  type ExerciseSessionPoint,
  type MetricKey,
} from '../../lib/exerciseAnalytics';
import { theme } from '../../theme';

type Props = {
  sessions: ExerciseSessionPoint[];
  metric: MetricKey;
  unit: string;
  isDuration?: boolean;
  lowerIsBetter?: boolean;
  activeIndex: number | null;
  onActiveIndexChange: (index: number | null) => void;
  onScrubStateChange?: (scrubbing: boolean) => void;
};

type PlotPoint = {
  x: number;
  y: number;
  value: number;
  session: ExerciseSessionPoint;
};

const SVG_HEIGHT = 186;
const PAD_X = 18;
const PAD_TOP = 26;
const PAD_BOTTOM = 16;

export default function ExerciseChart({
  sessions,
  metric,
  unit,
  isDuration = false,
  lowerIsBetter = false,
  activeIndex,
  onActiveIndexChange,
  onScrubStateChange,
}: Props) {
  const [width, setWidth] = useState(320);

  const coords = useMemo<PlotPoint[]>(() => {
    if (sessions.length === 0 || width <= PAD_X * 2) return [];

    const values = sessions.map((s) => getMetricValue(s, metric));
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min;
    const plotW = width - PAD_X * 2;
    const plotH = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;

    return sessions.map((session, i) => {
      const value = values[i];
      const x =
        sessions.length === 1
          ? width / 2
          : PAD_X + (i / (sessions.length - 1)) * plotW;
      const ratio = span === 0 ? 0.5 : (value - min) / span;
      const y = PAD_TOP + (1 - ratio) * plotH;
      return { x, y, value, session };
    });
  }, [sessions, metric, width]);

  const peakIndex = useMemo(() => {
    if (coords.length === 0) return -1;
    let best = 0;
    for (let i = 1; i < coords.length; i++) {
      if (lowerIsBetter) {
        if (coords[i].value > 0 && (coords[best].value === 0 || coords[i].value <= coords[best].value)) {
          best = i;
        }
      } else if (coords[i].value >= coords[best].value) {
        best = i;
      }
    }
    return best;
  }, [coords, lowerIsBetter]);

  const coordsRef = useRef(coords);
  coordsRef.current = coords;
  const onChangeRef = useRef(onActiveIndexChange);
  onChangeRef.current = onActiveIndexChange;
  const onScrubRef = useRef(onScrubStateChange);
  onScrubRef.current = onScrubStateChange;

  function findNearestIndex(touchX: number): number | null {
    const list = coordsRef.current;
    if (list.length === 0) return null;
    let nearest = 0;
    let minDiff = Math.abs(list[0].x - touchX);
    for (let i = 1; i < list.length; i++) {
      const diff = Math.abs(list[i].x - touchX);
      if (diff < minDiff) {
        minDiff = diff;
        nearest = i;
      }
    }
    return nearest;
  }

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => coordsRef.current.length > 0,
      onMoveShouldSetPanResponder: () => coordsRef.current.length > 0,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        onScrubRef.current?.(true);
        onChangeRef.current(findNearestIndex(evt.nativeEvent.locationX));
      },
      onPanResponderMove: (evt) => {
        onChangeRef.current(findNearestIndex(evt.nativeEvent.locationX));
      },
      onPanResponderRelease: () => {
        onScrubRef.current?.(false);
        onChangeRef.current(null);
      },
      onPanResponderTerminate: () => {
        onScrubRef.current?.(false);
        onChangeRef.current(null);
      },
    }),
  ).current;

  function handleLayout(e: LayoutChangeEvent) {
    const nextWidth = Math.round(e.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== width) {
      setWidth(nextWidth);
    }
  }

  if (sessions.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyTitle}>No sessions in this range</Text>
        <Text style={styles.emptySub}>
          Log this exercise or switch to a wider time range.
        </Text>
      </View>
    );
  }

  const resolvedIndex =
    activeIndex !== null && activeIndex >= 0 && activeIndex < coords.length
      ? activeIndex
      : coords.length - 1;
  const activePoint = coords[resolvedIndex];
  const peakPoint = peakIndex >= 0 ? coords[peakIndex] : null;

  const pathData =
    coords.length > 1
      ? coords.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
      : '';

  const midIndex = Math.floor((sessions.length - 1) / 2);
  const prBadgeX = peakPoint
    ? Math.min(Math.max(peakPoint.x - 14, 4), width - 32)
    : 0;
  const prBadgeY = peakPoint ? Math.max(peakPoint.y - 24, 2) : 2;

  return (
    <View style={styles.container} onLayout={handleLayout}>
      {activePoint && (
        <View style={styles.tooltip}>
          <Text style={styles.tooltipText}>
            {formatShortDate(activePoint.session.startedAt)} ·{' '}
            {formatMetricValue(activePoint.value, { isDuration })}
            {unit ? ` ${unit}` : ''}
          </Text>
        </View>
      )}

      <View style={styles.svgWrap} {...panResponder.panHandlers}>
        <Svg width={width} height={SVG_HEIGHT}>
          <Line
            x1={0}
            x2={width}
            y1={42}
            y2={42}
            stroke={theme.colors.border}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <Line
            x1={0}
            x2={width}
            y1={96}
            y2={96}
            stroke={theme.colors.border}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <Line
            x1={0}
            x2={width}
            y1={150}
            y2={150}
            stroke={theme.colors.border}
            strokeWidth={1}
            strokeDasharray="3 3"
          />

          {activePoint && (
            <Line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={14}
              y2={SVG_HEIGHT - 6}
              stroke={theme.colors.textSecondary}
              strokeWidth={1}
              strokeDasharray="2 2"
            />
          )}

          {pathData !== '' && (
            <Path
              d={pathData}
              fill="none"
              stroke={theme.colors.accent}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {coords.map((pt, idx) => {
            if (idx === resolvedIndex) return null;
            return (
              <Circle
                key={pt.session.id}
                cx={pt.x}
                cy={pt.y}
                r={3.5}
                fill={theme.colors.background}
                stroke={theme.colors.accent}
                strokeWidth={2}
              />
            );
          })}

          {peakPoint && coords.length > 1 && (
            <G transform={`translate(${prBadgeX}, ${prBadgeY})`}>
              <Rect
                width={28}
                height={15}
                rx={4}
                fill={theme.colors.surfaceRaised}
                stroke={theme.colors.border}
                strokeWidth={1}
              />
              <SvgText
                x={14}
                y={10.5}
                fill={theme.colors.accent}
                fontSize={9}
                fontWeight="700"
                textAnchor="middle"
              >
                PR
              </SvgText>
            </G>
          )}

          {activePoint && (
            <Circle
              cx={activePoint.x}
              cy={activePoint.y}
              r={5.5}
              fill={theme.colors.accent}
              stroke={theme.colors.background}
              strokeWidth={2}
            />
          )}
        </Svg>
      </View>

      <View style={styles.axisRow}>
        {sessions.length === 1 ? (
          <Text style={[styles.axisLabel, styles.axisCenter]}>
            {formatAxisDate(sessions[0].startedAt)}
          </Text>
        ) : (
          <>
            <Text style={styles.axisLabel}>
              {formatAxisDate(sessions[0].startedAt)}
            </Text>
            {sessions.length >= 3 && (
              <Text style={styles.axisLabel}>
                {formatAxisDate(sessions[midIndex].startedAt)}
              </Text>
            )}
            <Text style={styles.axisLabel}>
              {formatAxisDate(sessions[sessions.length - 1].startedAt)}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 220,
    justifyContent: 'space-between',
  },
  svgWrap: {
    height: SVG_HEIGHT,
  },
  tooltip: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  tooltipText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
  },
  axisRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  axisLabel: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  axisCenter: {
    flex: 1,
    textAlign: 'center',
  },
  emptyBox: {
    height: 220,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
    gap: theme.space.xs,
  },
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 16,
  },
  emptySub: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    textAlign: 'center',
  },
});
