import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ConfirmModal from '../ui/ConfirmModal';
import PrimaryBtn from '../ui/PrimaryBtn';
import {
  MUSCLES,
  type DistanceUnit,
  type Muscle,
  type TrackingType,
} from '../../data/exercises';
import { TRACKING_TYPE_OPTIONS } from '../../lib/exerciseTracking';
import { capitalize } from '../../lib/format';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  addCustomExercise,
  selectAllExercises,
} from '../../store/exercisesSlice';
import { theme } from '../../theme';

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function CreateExerciseModal({ visible, onClose }: Props) {
  const dispatch = useAppDispatch();
  const allExercises = useAppSelector(selectAllExercises);

  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<Muscle>('chest');
  const [trackingType, setTrackingType] = useState<TrackingType>('weight_reps');
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>('km');
  const [warnState, setWarnState] = useState<{
    title: string;
    message: string;
  } | null>(null);

  function resetAndClose() {
    setName('');
    setMuscle('chest');
    setTrackingType('weight_reps');
    setDistanceUnit('km');
    onClose();
  }

  function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) {
      setWarnState({
        title: 'Name required',
        message: 'Enter a name for your exercise.',
      });
      return;
    }
    const duplicate = allExercises.some(
      (e) => e.name.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (duplicate) {
      setWarnState({
        title: 'Already exists',
        message: `"${trimmed}" is already in your list.`,
      });
      return;
    }

    dispatch(
      addCustomExercise({
        name: trimmed,
        muscle,
        trackingType,
        distanceUnit: trackingType === 'distance_time' ? distanceUnit : undefined,
      }),
    );
    resetAndClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={resetAndClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={resetAndClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>New Custom Exercise</Text>
            <Pressable
              onPress={resetAndClose}
              hitSlop={8}
              style={styles.closeBtn}
              accessibilityLabel="Close"
            >
              <Ionicons
                name="close"
                size={20}
                color={theme.colors.textSecondary}
              />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.section}>
              <Text style={styles.label}>EXERCISE NAME</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Bulgarian Split Squat"
                placeholderTextColor={theme.colors.textSecondary}
                style={styles.input}
                autoCapitalize="words"
                returnKeyType="done"
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>MUSCLE GROUP</Text>
              <View style={styles.chipWrap}>
                {MUSCLES.map((m) => {
                  const active = m === muscle;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setMuscle(m)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {capitalize(m)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>LOGGING TYPE</Text>
              <View style={styles.typeList}>
                {TRACKING_TYPE_OPTIONS.map((opt) => {
                  const active = opt.key === trackingType;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => setTrackingType(opt.key)}
                      style={[styles.typeRow, active && styles.typeRowActive]}
                    >
                      <View style={styles.typeText}>
                        <Text
                          style={[
                            styles.typeLabel,
                            active && styles.typeLabelActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                        <Text style={styles.typeHint}>{opt.hint}</Text>
                      </View>
                      <Ionicons
                        name={active ? 'radio-button-on' : 'radio-button-off'}
                        size={20}
                        color={
                          active
                            ? theme.colors.accent
                            : theme.colors.textSecondary
                        }
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {trackingType === 'distance_time' && (
              <View style={styles.section}>
                <Text style={styles.label}>DISTANCE UNIT</Text>
                <View style={styles.unitRow}>
                  {(['km', 'm'] as const).map((unit) => {
                    const active = distanceUnit === unit;
                    return (
                      <Pressable
                        key={unit}
                        onPress={() => setDistanceUnit(unit)}
                        style={[
                          styles.unitBtn,
                          active && styles.unitBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.unitText,
                            active && styles.unitTextActive,
                          ]}
                        >
                          {unit === 'km' ? 'Kilometers (km)' : 'Meters (m)'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <PrimaryBtn title="Create Exercise" onPress={handleSave} />
          </View>
        </View>
      </View>

      <ConfirmModal
        visible={warnState !== null}
        title={warnState?.title ?? ''}
        message={warnState?.message}
        cancelText="OK"
        onCancel={() => setWarnState(null)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.lg,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.surfaceHigh,
    marginBottom: theme.space.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.space.md,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 18,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 0,
  },
  body: {
    gap: theme.space.md,
    paddingBottom: theme.space.md,
  },
  section: {
    gap: theme.space.sm,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.medium,
    fontSize: 15,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chipActive: {
    backgroundColor: theme.colors.surfaceActive,
    borderColor: theme.colors.accent,
  },
  chipText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 13,
  },
  chipTextActive: {
    color: theme.colors.accent,
  },
  typeList: {
    gap: theme.space.sm,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  typeRowActive: {
    backgroundColor: theme.colors.surfaceActive,
    borderColor: theme.colors.accent,
  },
  typeText: {
    gap: 2,
  },
  typeLabel: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 14,
  },
  typeLabelActive: {
    color: theme.colors.accent,
  },
  typeHint: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  unitRow: {
    flexDirection: 'row',
    gap: theme.space.sm,
  },
  unitBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  unitBtnActive: {
    backgroundColor: theme.colors.surfaceActive,
    borderColor: theme.colors.accent,
  },
  unitText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 13,
  },
  unitTextActive: {
    color: theme.colors.accent,
  },
  footer: {
    paddingTop: theme.space.sm,
  },
});
