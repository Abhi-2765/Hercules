export type Preset = {
  id: string;
  name: string;
  description: string;
};

export const presets: Preset[] = [
  { id: 'ppl', name: 'Push / Pull / Legs', description: '3-6 days • Hypertrophy' },
  { id: 'ul', name: 'Upper / Lower Heavy', description: '4 days • Strength split' },
  { id: 'fb', name: 'Full Body', description: '3 days • Beginner friendly' },
];