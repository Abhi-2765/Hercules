import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  TextInput,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import TopBar from '../components/layout/TopBar';
import ConfirmModal from '../components/ui/ConfirmModal';
import CreateExerciseModal from '../components/workout/CreateExerciseModal';
import { TRACKING_TYPE_OPTIONS } from '../lib/exerciseTracking';
import { capitalize } from '../lib/format';
import { useAppDispatch, useAppSelector } from '../store';
import {
  deleteCustomExercise,
  selectCustomExercises,
} from '../store/exercisesSlice';
import {
  selectProfile,
  updateProfileSettings,
  type WeightUnit,
} from '../store/profileSlice';
import { theme } from '../theme';

type Unit = WeightUnit;
type EditField = 'height' | 'weight' | 'rest' | null;
type FeedbackType = 'bug' | 'feature';

type RowProps = {
  label: string;
  value?: string;
  mutedValue?: boolean;
  onPress: () => void;
};

function SettingRow({ label, value, mutedValue = false, onPress }: RowProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        {value !== undefined && (
          <Text style={[styles.rowValue, mutedValue && styles.rowValueMuted]}>
            {value}
          </Text>
        )}
        <Ionicons
          name="chevron-forward"
          size={18}
          color={theme.colors.textSecondary}
        />
      </View>
    </Pressable>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'H';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(selectProfile);
  const customExercises = useAppSelector(selectCustomExercises);
  const { name, email, unit, heightCm, weightVal, restSec } = profile;

  const setUnit = (next: Unit) =>
    dispatch(updateProfileSettings({ unit: next }));

  const [editField, setEditField] = useState<EditField>(null);
  const [draftVal, setDraftVal] = useState('');

  const [myExercisesOpen, setMyExercisesOpen] = useState(false);
  const [createExerciseOpen, setCreateExerciseOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    confirmText?: string;
    onConfirm?: () => void;
  } | null>(null);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<FeedbackType>('bug');
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackDetails, setFeedbackDetails] = useState('');

  function handleSubmitFeedback() {
    if (!feedbackTitle.trim() || !feedbackDetails.trim()) return;
    const label = feedbackType === 'bug' ? 'bug report' : 'feature request';
    setFeedbackOpen(false);
    setFeedbackTitle('');
    setFeedbackDetails('');
    setConfirmState({
      title: 'Thank you!',
      message: `Your ${label} has been submitted.`,
    });
  }

  function openEditor(field: Exclude<EditField, null>) {
    setEditField(field);
    if (field === 'height') setDraftVal(heightCm);
    else if (field === 'weight') setDraftVal(weightVal);
    else setDraftVal(restSec);
  }

  function saveEditor() {
    const cleaned = draftVal.trim();
    if (editField === 'height' && cleaned) {
      dispatch(updateProfileSettings({ heightCm: cleaned }));
    }
    if (editField === 'weight') {
      dispatch(updateProfileSettings({ weightVal: cleaned }));
    }
    if (editField === 'rest' && cleaned) {
      dispatch(updateProfileSettings({ restSec: cleaned }));
    }
    setEditField(null);
  }

  const editorMeta =
    editField === 'height'
      ? { title: 'Height (cm)', placeholder: '175' }
      : editField === 'weight'
        ? { title: `Body weight (${unit})`, placeholder: '72' }
        : { title: 'Rest timer (seconds)', placeholder: '90' };

  const handleTag = `@${(name || 'athlete').toLowerCase().replace(/\s+/g, '')}`;

  return (
    <Screen header={<TopBar title="Profile" showBell={false} />}>
      <Pressable
        onPress={() =>
          setConfirmState({
            title: name || 'Athlete',
            message: `${handleTag}\n${email}`,
          })
        }
        style={({ pressed }) => [styles.accountCard, pressed && styles.pressed]}
      >
        <View style={styles.accountLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(name)}</Text>
          </View>
          <View style={styles.accountInfo}>
            <Text style={styles.accountName} numberOfLines={1}>
              {name || 'Athlete'}
            </Text>
            <Text style={styles.accountUsername} numberOfLines={1}>
              {handleTag}
            </Text>
            <Text style={styles.accountEmail} numberOfLines={1}>
              {email}
            </Text>
          </View>
        </View>
      </Pressable>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>BODY STATS</Text>
        <View style={styles.groupCard}>
          <SettingRow
            label="Height"
            value={heightCm ? `${heightCm} cm` : 'Not set'}
            mutedValue={!heightCm}
            onPress={() => openEditor('height')}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Body weight"
            value={weightVal ? `${weightVal} ${unit}` : 'Not set'}
            mutedValue={!weightVal}
            onPress={() => openEditor('weight')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PREFERENCES</Text>
        <View style={styles.groupCard}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Units</Text>
            <View style={styles.unitToggle}>
              <Pressable
                onPress={() => setUnit('kg')}
                style={[styles.unitBtn, unit === 'kg' && styles.unitBtnActive]}
              >
                <Text
                  style={[
                    styles.unitText,
                    unit === 'kg' && styles.unitTextActive,
                  ]}
                >
                  KG
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setUnit('lb')}
                style={[styles.unitBtn, unit === 'lb' && styles.unitBtnActive]}
              >
                <Text
                  style={[
                    styles.unitText,
                    unit === 'lb' && styles.unitTextActive,
                  ]}
                >
                  LB
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.divider} />

          <SettingRow
            label="Rest timer"
            value={`${restSec}s`}
            onPress={() => openEditor('rest')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>EXERCISES</Text>
        <View style={styles.groupCard}>
          <SettingRow
            label="My exercises"
            value={String(customExercises.length)}
            mutedValue={customExercises.length === 0}
            onPress={() => setMyExercisesOpen(true)}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Create custom exercise"
            onPress={() => setCreateExerciseOpen(true)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>FEEDBACK</Text>
        <View style={styles.groupCard}>
          <SettingRow
            label="Report a bug or request feature"
            onPress={() => setFeedbackOpen(true)}
          />
        </View>
      </View>

      <Pressable
        onPress={() =>
          setConfirmState({
            title: 'Log out',
            message: 'Are you sure you want to log out?',
            confirmText: 'Log out',
            onConfirm: () => setConfirmState(null),
          })
        }
        style={({ pressed }) => [styles.logoutBtn, pressed && styles.pressed]}
      >
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>

      <Modal
        visible={editField !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setEditField(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editorMeta.title}</Text>
            <TextInput
              value={draftVal}
              onChangeText={(t) => setDraftVal(t.replace(/[^0-9.]/g, ''))}
              keyboardType="decimal-pad"
              placeholder={editorMeta.placeholder}
              placeholderTextColor={theme.colors.textSecondary}
              autoFocus
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setEditField(null)}
                style={styles.modalCancel}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={saveEditor} style={styles.modalSave}>
                <Text style={styles.modalSaveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={feedbackOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFeedbackOpen(false)}
      >
        <View style={styles.feedbackOverlay}>
          <Pressable
            style={styles.feedbackBackdrop}
            onPress={() => setFeedbackOpen(false)}
          />
          <View style={styles.feedbackSheet}>
            <View style={styles.feedbackHeader}>
              <Text style={styles.modalTitle}>Send Feedback</Text>
              <Pressable
                onPress={() => setFeedbackOpen(false)}
                hitSlop={8}
                accessibilityLabel="Close feedback form"
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
            </View>

            <View style={styles.typeToggle}>
              <Pressable
                onPress={() => setFeedbackType('bug')}
                style={[
                  styles.typeBtn,
                  feedbackType === 'bug' && styles.typeBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.typeText,
                    feedbackType === 'bug' && styles.typeTextActive,
                  ]}
                >
                  BUG REPORT
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setFeedbackType('feature')}
                style={[
                  styles.typeBtn,
                  feedbackType === 'feature' && styles.typeBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.typeText,
                    feedbackType === 'feature' && styles.typeTextActive,
                  ]}
                >
                  FEATURE REQUEST
                </Text>
              </Pressable>
            </View>

            <TextInput
              value={feedbackTitle}
              onChangeText={setFeedbackTitle}
              placeholder={
                feedbackType === 'bug'
                  ? 'Short summary of the issue'
                  : 'Feature title'
              }
              placeholderTextColor={theme.colors.textSecondary}
              style={styles.modalInput}
            />

            <TextInput
              value={feedbackDetails}
              onChangeText={setFeedbackDetails}
              placeholder={
                feedbackType === 'bug'
                  ? 'What happened and how can we reproduce it?'
                  : 'Describe what you would like to see...'
              }
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={[styles.modalInput, styles.feedbackTextarea]}
            />

            <Pressable
              onPress={handleSubmitFeedback}
              disabled={!feedbackTitle.trim() || !feedbackDetails.trim()}
              style={({ pressed }) => [
                styles.submitBtn,
                (!feedbackTitle.trim() || !feedbackDetails.trim()) &&
                  styles.submitBtnDisabled,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.submitText}>Submit</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={myExercisesOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMyExercisesOpen(false)}
      >
        <View style={styles.feedbackOverlay}>
          <Pressable
            style={styles.feedbackBackdrop}
            onPress={() => setMyExercisesOpen(false)}
          />
          <View style={styles.feedbackSheet}>
            <View style={styles.feedbackHeader}>
              <Text style={styles.modalTitle}>My Exercises</Text>
              <View style={styles.myExHeaderActions}>
                <Pressable
                  onPress={() => {
                    setMyExercisesOpen(false);
                    setCreateExerciseOpen(true);
                  }}
                  style={styles.addSmallBtn}
                >
                  <Ionicons
                    name="add"
                    size={16}
                    color={theme.colors.textOnAccent}
                  />
                  <Text style={styles.addSmallText}>New</Text>
                </Pressable>
                <Pressable
                  onPress={() => setMyExercisesOpen(false)}
                  hitSlop={8}
                >
                  <Ionicons
                    name="close"
                    size={22}
                    color={theme.colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {customExercises.length === 0 ? (
              <View style={styles.emptyCustom}>
                <Text style={styles.emptyCustomText}>
                  You haven&apos;t created any custom exercises yet.
                </Text>
              </View>
            ) : (
              <FlatList
                data={customExercises}
                keyExtractor={(item) => item.id}
                style={styles.customList}
                ItemSeparatorComponent={() => <View style={styles.divider} />}
                renderItem={({ item }) => {
                  const typeLabel =
                    TRACKING_TYPE_OPTIONS.find(
                      (o) => o.key === (item.trackingType ?? 'weight_reps'),
                    )?.label ?? 'Weight + reps';
                  return (
                    <View style={styles.customRow}>
                      <View style={styles.customInfo}>
                        <Text style={styles.customName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.customMeta}>
                          {capitalize(item.muscle)} · {typeLabel}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() =>
                          setConfirmState({
                            title: 'Delete Exercise',
                            message: `Remove "${item.name}" from your custom exercises?`,
                            confirmText: 'Delete',
                            onConfirm: () => {
                              dispatch(deleteCustomExercise(item.id));
                              setConfirmState(null);
                            },
                          })
                        }
                        hitSlop={8}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color={theme.colors.danger}
                        />
                      </Pressable>
                    </View>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>

      <CreateExerciseModal
        visible={createExerciseOpen}
        onClose={() => setCreateExerciseOpen(false)}
      />

      <ConfirmModal
        visible={confirmState !== null}
        title={confirmState?.title ?? ''}
        message={confirmState?.message}
        cancelText={confirmState?.confirmText ? 'Cancel' : 'OK'}
        confirmText={confirmState?.confirmText}
        onCancel={() => setConfirmState(null)}
        onConfirm={confirmState?.onConfirm}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  accountCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.space.md,
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  accountLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
    letterSpacing: 0.6,
  },
  accountInfo: {
    flex: 1,
    gap: 1,
  },
  accountName: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
    letterSpacing: -0.2,
  },
  accountUsername: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.medium,
    fontSize: 13,
  },
  accountEmail: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
  section: {
    gap: theme.space.sm,
  },
  sectionTitle: {
    paddingHorizontal: 4,
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 1,
  },
  groupCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  row: {
    minHeight: 56,
    paddingHorizontal: theme.space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.regular,
    fontSize: 15,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  rowValue: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  rowValueMuted: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
  },
  unitToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  unitBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  unitBtnActive: {
    backgroundColor: theme.colors.surfaceHigh,
  },
  unitText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  unitTextActive: {
    color: theme.colors.accent,
  },
  logoutBtn: {
    minHeight: 56,
    backgroundColor: theme.colors.surfaceRaised,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.medium,
    fontSize: 15,
  },
  pressed: {
    opacity: 0.8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(8, 8, 8, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.space.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.space.lg,
    gap: theme.space.md,
  },
  modalTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 17,
  },
  modalInput: {
    minHeight: 48,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.space.sm,
  },
  modalCancel: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
  },
  modalCancelText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.medium,
    fontSize: 14,
  },
  modalSave: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.accent,
  },
  modalSaveText: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 14,
  },
  feedbackOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(8, 8, 8, 0.78)',
  },
  feedbackBackdrop: {
    flex: 1,
  },
  feedbackSheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.space.lg,
    paddingBottom: theme.space.xl,
    gap: theme.space.md,
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeToggle: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
  },
  typeBtnActive: {
    backgroundColor: theme.colors.accent,
  },
  typeText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  typeTextActive: {
    color: theme.colors.textOnAccent,
  },
  feedbackTextarea: {
    minHeight: 100,
    paddingTop: 12,
  },
  submitBtn: {
    minHeight: 50,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.4,
  },
  submitText: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 15,
  },
  myExHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
  },
  addSmallText: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
  },
  emptyCustom: {
    paddingVertical: theme.space.xl,
    alignItems: 'center',
  },
  emptyCustomText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
  },
  customList: {
    maxHeight: 340,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: theme.space.md,
  },
  customInfo: {
    flex: 1,
    gap: 2,
  },
  customName: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 15,
  },
  customMeta: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
});
