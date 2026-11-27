import type { Muscle } from '../data/exercises';

const chestImg = require('../assets/muscles/chest.jpg');
const upperChestImg = require('../assets/muscles/upper_chest.jpg');
const backImg = require('../assets/muscles/back.jpg');
const legsImg = require('../assets/muscles/legs.jpg');
const shouldersImg = require('../assets/muscles/shoulders.jpg');
const bicepsImg = require('../assets/muscles/biceps.jpg');
const tricepsImg = require('../assets/muscles/triceps.jpg');
const forearmsImg = require('../assets/muscles/forearms.jpg');
const absImg = require('../assets/muscles/abs.jpg');

export const MUSCLE_IMAGES: Record<Muscle, number> = {
  chest: chestImg,
  back: backImg,
  legs: legsImg,
  shoulders: shouldersImg,
  arms: bicepsImg,
  core: absImg,
  cardio: legsImg,
};

export function getMuscleImage(muscleName: string): number {
  const m = muscleName.trim().toLowerCase();
  if (m.includes('upper chest')) return upperChestImg;
  if (m.includes('chest') || m.includes('pec')) return chestImg;
  if (m.includes('tricep')) return tricepsImg;
  if (m.includes('forearm')) return forearmsImg;
  if (m.includes('bicep') || m.includes('arm')) return bicepsImg;
  if (m.includes('shoulder') || m.includes('delt')) return shouldersImg;
  if (m.includes('back') || m.includes('lat') || m.includes('trap')) return backImg;
  if (m.includes('core') || m.includes('ab') || m.includes('oblique')) return absImg;
  if (m.includes('leg') || m.includes('quad') || m.includes('ham') || m.includes('glute') || m.includes('calf') || m.includes('cardio')) return legsImg;
  return chestImg;
}
