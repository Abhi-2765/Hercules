import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Vibration,
  Keyboard,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

type TimerStatus = 'idle' | 'running' | 'paused';

function formatRest(sec: number): string {
  const mins = Math.floor(sec / 60);
  const secs = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function RestTimerCard() {
  const [customSecText, setCustomSecText] = useState('90');
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [totalSec, setTotalSec] = useState(90);
  const [remainingSec, setRemainingSec] = useState(90);
  const [endsAt, setEndsAt] = useState<number | null>(null);

  useEffect(() => {
    if (status !== 'running' || endsAt === null) return;

    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) {
        Vibration.vibrate(400);
        setStatus('idle');
        setEndsAt(null);
      }
    };

    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [status, endsAt]);

  function handleStart() {
    Keyboard.dismiss();
    const parsed = parseInt(customSecText, 10);
    const secs = Number.isNaN(parsed) || parsed <= 0 ? 60 : parsed;
    setCustomSecText(String(secs));
    setTotalSec(secs);
    setRemainingSec(secs);
    setEndsAt(Date.now() + secs * 1000);
    setStatus('running');
  }

  function handlePauseResume() {
    if (status === 'running') {
      const left =
        endsAt !== null
          ? Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
          : remainingSec;
      setRemainingSec(left);
      setEndsAt(null);
      setStatus('paused');
    } else if (status === 'paused') {
      setEndsAt(Date.now() + remainingSec * 1000);
      setStatus('running');
    }
  }

  function handleStop() {
    setStatus('idle');
    setEndsAt(null);
  }

  const progress =
    totalSec > 0 ? Math.min(1, Math.max(0, remainingSec / totalSec)) : 0;

  return (
    <View style={styles.card}>
      {status === 'idle' ? (
        <View style={styles.row}>
          <View style={styles.left}>
            <Ionicons
              name="timer-outline"
              size={20}
              color={theme.colors.accent}
            />
            <Text style={styles.label}>REST</Text>
          </View>

          <View style={styles.idleRight}>
            <View style={styles.inputWrap}>
              <TextInput
                value={customSecText}
                onChangeText={(t) => setCustomSecText(t.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                maxLength={4}
                placeholder="90"
                placeholderTextColor={theme.colors.textSecondary}
                style={styles.input}
                accessibilityLabel="Rest duration in seconds"
              />
              <Text style={styles.unit}>s</Text>
            </View>

            <Pressable
              onPress={handleStart}
              style={({ pressed }) => [
                styles.startBtn,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Start rest timer"
            >
              <Ionicons
                name="play"
                size={14}
                color={theme.colors.textOnAccent}
              />
              <Text style={styles.startText}>START</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.activeWrap}>
          <View style={styles.row}>
            <View style={styles.left}>
              <Ionicons
                name="timer-outline"
                size={20}
                color={
                  status === 'running'
                    ? theme.colors.accent
                    : theme.colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.countdown,
                  status === 'paused' && styles.countdownPaused,
                ]}
              >
                {formatRest(remainingSec)}
              </Text>
              {status === 'paused' && (
                <Text style={styles.pausedTag}>PAUSED</Text>
              )}
            </View>

            <View style={styles.controls}>
              <Pressable
                onPress={handlePauseResume}
                style={({ pressed }) => [
                  styles.ctrlBtn,
                  pressed && styles.pressed,
                ]}
                accessibilityLabel={
                  status === 'running' ? 'Pause rest' : 'Resume rest'
                }
              >
                <Ionicons
                  name={status === 'running' ? 'pause' : 'play'}
                  size={16}
                  color={theme.colors.textPrimary}
                />
              </Pressable>

              <Pressable
                onPress={handleStop}
                style={({ pressed }) => [
                  styles.ctrlBtn,
                  styles.stopBtn,
                  pressed && styles.pressed,
                ]}
                accessibilityLabel="Stop rest"
              >
                <Ionicons name="stop" size={16} color={theme.colors.danger} />
              </Pressable>
            </View>
          </View>

          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${Math.round(progress * 100)}%` },
                status === 'paused' && styles.fillPaused,
              ]}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: theme.space.md,
    paddingVertical: 12,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  idleRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 10,
    height: 36,
    minWidth: 68,
  },
  input: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    minWidth: 34,
    textAlign: 'right',
    paddingVertical: 0,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
    marginLeft: 2,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
  },
  startText: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  activeWrap: {
    gap: 10,
  },
  countdown: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
  },
  countdownPaused: {
    color: theme.colors.textSecondary,
  },
  pausedTag: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  ctrlBtn: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopBtn: {
    backgroundColor: theme.colors.dangerBorder,
  },
  track: {
    height: 3,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
  },
  fillPaused: {
    backgroundColor: theme.colors.textSecondary,
  },
  pressed: {
    opacity: 0.85,
  },
});
