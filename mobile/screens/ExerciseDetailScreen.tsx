import { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import BackHeader from '../components/layout/BackHeader';
import Card from '../components/ui/Card';
import PrimaryBtn from '../components/ui/PrimaryBtn';
import { TRACKING_TYPE_OPTIONS } from '../lib/exerciseTracking';
import { capitalize } from '../lib/format';
import { MUSCLE_IMAGES } from '../lib/muscleImages';
import { confirmOrStartSession } from '../lib/sessionGuard';
import { useAppDispatch, useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import { selectProfile } from '../store/profileSlice';
import { selectExercise, startSession } from '../store/sessionSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ExerciseDetail'>;

const REPO_IMAGE_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

export default function ExerciseDetailScreen({ navigation, route }: Props) {
  const { exerciseId } = route.params;
  const dispatch = useAppDispatch();
  const allExercises = useAppSelector(selectAllExercises);
  const activeSession = useAppSelector((state) => state.session.active);
  const defaultRestSec = Number(useAppSelector(selectProfile).restSec) || 90;
  const [imageIndex, setImageIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  const exercise = useMemo(
    () => allExercises.find((e) => e.id === exerciseId),
    [allExercises, exerciseId],
  );

  useEffect(() => {
    setImageIndex(0);
    setImageFailed(false);
    const paths = exercise?.images ?? [];
    for (const p of paths) {
      Image.prefetch(`${REPO_IMAGE_BASE}${p}`).catch(() => {});
    }
  }, [exercise]);

  if (!exercise) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <BackHeader title="Exercise" onBack={() => navigation.goBack()} />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Exercise not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const trackingType = exercise.trackingType ?? 'weight_reps';
  const distanceUnit = exercise.distanceUnit ?? 'km';
  const trackingMeta =
    TRACKING_TYPE_OPTIONS.find((t) => t.key === trackingType) ??
    TRACKING_TYPE_OPTIONS[0];
  const repoImages = exercise.images ?? [];
  const activeRepoPath =
    !imageFailed && repoImages.length > 0
      ? repoImages[imageIndex % repoImages.length]
      : null;
  const secondaryMuscles = exercise.secondary.slice(0, 2);

  function handleStartExercise() {
    if (!exercise) return;
    confirmOrStartSession({
      activeSession,
      nextLabel: exercise.name,
      dispatch,
      onGoToPending: (screen) => navigation.navigate(screen),
      onStartNew: () => {
        dispatch(
          startSession({
            planName: null,
            defaultRestSec,
            exercises: [
              {
                name: exercise.name,
                muscle: exercise.muscle.toUpperCase(),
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

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <BackHeader title={exercise.name} onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          disabled={repoImages.length <= 1 || imageFailed}
          onPress={() => setImageIndex((i) => (i + 1) % repoImages.length)}
          style={styles.imageBox}
        >
          {activeRepoPath ? (
            <Image
              source={{ uri: `${REPO_IMAGE_BASE}${activeRepoPath}` }}
              style={styles.image}
              resizeMode="cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <Image
              source={MUSCLE_IMAGES[exercise.muscle]}
              style={styles.image}
              resizeMode="contain"
            />
          )}
          {activeRepoPath && repoImages.length > 1 && (
            <View style={styles.imageToggleBadge}>
              <Text style={styles.imageToggleText}>
                {(imageIndex % repoImages.length) + 1}/{repoImages.length} · Tap to switch
              </Text>
            </View>
          )}
        </Pressable>

        <View style={styles.titleBlock}>
          <Text style={styles.name}>{exercise.name}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.primaryBadge}>
              <Text style={styles.primaryBadgeText}>
                {capitalize(exercise.muscle)}
              </Text>
            </View>
            {exercise.isCustom && (
              <View style={styles.customBadge}>
                <Text style={styles.customBadgeText}>Custom</Text>
              </View>
            )}
          </View>
        </View>

        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>PRIMARY MUSCLE</Text>
            <Text style={styles.infoValue}>{capitalize(exercise.muscle)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>SECONDARY MUSCLES</Text>
            {secondaryMuscles.length > 0 ? (
              <View style={styles.tagWrap}>
                {secondaryMuscles.map((sec) => (
                  <View key={sec} style={styles.tag}>
                    <Text style={styles.tagText}>{capitalize(sec)}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.infoMuted}>None</Text>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>LOGGING METRICS</Text>
            <Text style={styles.infoValue}>
              {trackingMeta.label} ({trackingMeta.hint})
            </Text>
          </View>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryBtn
          title="Start Exercise"
          icon="play"
          onPress={handleStartExercise}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: theme.space.md,
    paddingBottom: theme.space.xl,
    gap: theme.space.md,
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1.25,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageToggleBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(8, 8, 8, 0.78)',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  imageToggleText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.medium,
    fontSize: 11,
  },
  titleBlock: {
    gap: theme.space.sm,
  },
  name: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 22,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  primaryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceActive,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  primaryBadgeText: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
  },
  customBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  customBadgeText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
  },
  infoCard: {
    gap: theme.space.md,
  },
  infoRow: {
    gap: 6,
  },
  infoLabel: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  infoValue: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 15,
  },
  infoMuted: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  tagText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.medium,
    fontSize: 12,
  },
  footer: {
    padding: theme.space.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
  },
});
