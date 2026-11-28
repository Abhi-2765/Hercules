import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { StoredProfile } from '../db/database';

export type WeightUnit = 'kg' | 'lb';
export type WeekStartDay = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun .. 6 = Sat

export type ProfileState = {
  name: string;
  email: string;
  unit: WeightUnit;
  heightCm: string;
  weightVal: string;
  restSec: string;
  weekStart: WeekStartDay;
  onboarded: boolean;
};

const initialState: ProfileState = {
  name: '',
  email: '',
  unit: 'kg',
  heightCm: '175',
  weightVal: '',
  restSec: '90',
  weekStart: 0,
  onboarded: false,
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    hydrateProfile(state, action: PayloadAction<StoredProfile | null>) {
      if (!action.payload) {
        state.onboarded = false;
        return;
      }
      state.name = action.payload.name;
      state.email = action.payload.email;
      state.unit = action.payload.unit;
      state.heightCm = action.payload.heightCm;
      state.weightVal = action.payload.weightVal;
      state.restSec = action.payload.restSec;
      state.weekStart = action.payload.weekStart ?? 0;
      state.onboarded = Boolean(action.payload.name && action.payload.email);
    },

    setProfile(
      state,
      action: PayloadAction<{
        name: string;
        email: string;
        unit?: WeightUnit;
        heightCm?: string;
        weightVal?: string;
        restSec?: string;
      }>,
    ) {
      state.name = action.payload.name.trim();
      state.email = action.payload.email.trim();
      if (action.payload.unit) state.unit = action.payload.unit;
      if (action.payload.heightCm !== undefined) {
        state.heightCm = action.payload.heightCm.trim() || '175';
      }
      if (action.payload.weightVal !== undefined) {
        state.weightVal = action.payload.weightVal.trim();
      }
      if (action.payload.restSec !== undefined) {
        state.restSec = action.payload.restSec.trim() || '90';
      }
      state.onboarded = true;
    },

    updateProfileSettings(
      state,
      action: PayloadAction<
        Partial<
          Pick<
            ProfileState,
            'name' | 'email' | 'unit' | 'heightCm' | 'weightVal' | 'restSec' | 'weekStart'
          >
        >
      >,
    ) {
      const p = action.payload;
      if (p.name !== undefined) state.name = p.name.trim();
      if (p.email !== undefined) state.email = p.email.trim();
      if (p.unit !== undefined) state.unit = p.unit;
      if (p.heightCm !== undefined) state.heightCm = p.heightCm;
      if (p.weightVal !== undefined) state.weightVal = p.weightVal;
      if (p.restSec !== undefined) state.restSec = p.restSec;
      if (p.weekStart !== undefined) state.weekStart = p.weekStart;
    },

    logoutProfile(state) {
      state.name = '';
      state.email = '';
      state.unit = 'kg';
      state.heightCm = '175';
      state.weightVal = '';
      state.restSec = '90';
      state.weekStart = 0;
      state.onboarded = false;
    },
  },
});

export const {
  hydrateProfile,
  setProfile,
  updateProfileSettings,
  logoutProfile,
} = profileSlice.actions;

export const selectProfile = (state: { profile: ProfileState }) => state.profile;

export default profileSlice.reducer;
