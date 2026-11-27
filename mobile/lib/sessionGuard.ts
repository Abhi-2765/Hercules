import { Alert } from 'react-native';
import type { AppDispatch } from '../store';
import { recordWorkout } from '../store/historySlice';
import type { ActiveSession } from '../store/sessionSlice';

type GuardOptions = {
  activeSession: ActiveSession | null;
  nextLabel: string;
  dispatch: AppDispatch;
  onStartNew: () => void;
  onGoToPending: (screen: 'ActivePlan' | 'ActiveExercise') => void;
};

/**
 * Checks whether another workout session is already in progress.
 * If idle, runs `onStartNew` immediately; otherwise prompts the user to
 * resume the pending session or end it (saving any logged sets) and start the new one.
 */
export function confirmOrStartSession({
  activeSession,
  nextLabel,
  dispatch,
  onStartNew,
  onGoToPending,
}: GuardOptions): void {
  if (!activeSession) {
    onStartNew();
    return;
  }

  const activeLabel =
    activeSession.planName ??
    activeSession.exercises[0]?.name ??
    'current workout';

  const pendingScreen: 'ActivePlan' | 'ActiveExercise' =
    activeSession.planName !== null && activeSession.currentIndex === null
      ? 'ActivePlan'
      : 'ActiveExercise';

  Alert.alert(
    'Workout in Progress',
    `You already have "${activeLabel}" in progress. Do you want to end it and start "${nextLabel}"?`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Go to Pending',
        onPress: () => onGoToPending(pendingScreen),
      },
      {
        text: 'End & Start New',
        style: 'destructive',
        onPress: () => {
          dispatch(
            recordWorkout({
              planName: activeSession.planName,
              startedAt: activeSession.startedAt,
              exercises: activeSession.exercises,
            }),
          );
          onStartNew();
        },
      },
    ],
  );
}
