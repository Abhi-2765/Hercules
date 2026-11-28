import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as XLSX from 'xlsx';
import { loadAllHistoryForExport } from '../db/database';
import type { Plan } from '../data/plans';
import type { ProfileState } from '../store/profileSlice';

export async function exportWorkoutDataToExcel(
  profile: ProfileState,
  plans: Plan[],
): Promise<void> {
  const allHistory = await loadAllHistoryForExport(profile.email);

  const historyRows: Record<string, string | number>[] = [];
  for (const record of allHistory) {
    const dateStr = new Date(record.startedAt).toISOString().slice(0, 10);
    const workoutName = record.planName ?? 'Freestyle Workout';
    for (const ex of record.exercises) {
      ex.sets.forEach((s, idx) => {
        historyRows.push({
          Date: dateStr,
          Workout: workoutName,
          Exercise: ex.name,
          Muscle: ex.muscle,
          Set: idx + 1,
          [`Weight (${profile.unit})`]: s.weight ?? '',
          Reps: s.reps ?? '',
          'Duration (s)': s.durationSec ?? '',
          Distance: s.distance ?? '',
          'Distance Unit': s.distance !== undefined ? ex.distanceUnit ?? 'km' : '',
        });
      });
    }
  }

  if (historyRows.length === 0) {
    historyRows.push({
      Date: '',
      Workout: 'No workouts logged yet',
      Exercise: '',
      Muscle: '',
      Set: '',
      [`Weight (${profile.unit})`]: '',
      Reps: '',
      'Duration (s)': '',
      Distance: '',
      'Distance Unit': '',
    });
  }

  const planRows: Record<string, string | number>[] = [];
  for (const p of plans) {
    for (const ex of p.exercises) {
      planRows.push({
        Plan: p.name,
        'Last Used': p.lastUsedAt ? p.lastUsedAt.slice(0, 10) : '',
        Exercise: ex.name,
        Muscle: ex.muscle,
        'Target Sets': ex.targetSets ?? 3,
        'Target Reps': ex.targetReps ?? '8-12',
      });
    }
  }

  const profileRows = [
    {
      Name: profile.name,
      Email: profile.email,
      Unit: profile.unit,
      'Height (cm)': profile.heightCm,
      [`Body Weight (${profile.unit})`]: profile.weightVal,
      'Default Rest (s)': profile.restSec,
      'Exported At': new Date().toISOString(),
    },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(historyRows),
    'Workout History',
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      planRows.length > 0 ? planRows : [{ Plan: 'No plans' }],
    ),
    'Plans',
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(profileRows),
    'Profile',
  );

  const bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as
    | ArrayBuffer
    | Uint8Array;
  const uint8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);

  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `hercules-backup-${stamp}.xlsx`);
  await file.write(uint8);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('Sharing is not available on this device.');
  }

  await Sharing.shareAsync(file.uri, {
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    dialogTitle: 'Export Hercules Backup',
    UTI: 'com.microsoft.excel.xlsx',
  });
}
