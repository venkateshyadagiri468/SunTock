import { create } from 'zustand';
import { DEFAULT_WAKE_PREFERENCES } from '../constants/onboarding';
import {
  getOnboardingPreferences,
  saveOnboardingGoals,
  saveWakePreferences,
} from '../database/database';
import {
  normalizeGoals,
  normalizeMission,
  normalizeRepeatDays,
} from '../utils/onboardingValidation';

export const useOnboardingStore = create((set, get) => ({
  hydrated: false,
  isSaving: false,
  saveError: null,
  justSaved: false,

  selectedGoals: [...DEFAULT_WAKE_PREFERENCES.goals],
  wakeHour: DEFAULT_WAKE_PREFERENCES.wakeHour,
  wakeMinute: DEFAULT_WAKE_PREFERENCES.wakeMinute,
  wakePeriod: DEFAULT_WAKE_PREFERENCES.wakePeriod,
  repeatDays: [...DEFAULT_WAKE_PREFERENCES.repeatDays],
  preferredMission: DEFAULT_WAKE_PREFERENCES.preferredMission,
  onboardingCompleted: DEFAULT_WAKE_PREFERENCES.onboardingCompleted,
  lastSavedAt: null,

  hydrateFromDatabase: async () => {
    try {
      const prefs = await getOnboardingPreferences();
      set({
        hydrated: true,
        selectedGoals: prefs.goals,
        wakeHour: prefs.wakeHour,
        wakeMinute: prefs.wakeMinute,
        wakePeriod: prefs.wakePeriod,
        repeatDays: prefs.repeatDays,
        preferredMission: prefs.preferredMission,
        onboardingCompleted: prefs.onboardingCompleted,
        lastSavedAt: prefs.updatedAt,
        saveError: null,
      });
      return prefs;
    } catch (error) {
      set({
        hydrated: true,
        saveError: error?.message || 'Unable to load saved preferences.',
      });
      return null;
    }
  },

  toggleGoal: (goalId) => {
    set((state) => {
      const exists = state.selectedGoals.includes(goalId);
      const next = exists
        ? state.selectedGoals.filter((id) => id !== goalId)
        : normalizeGoals([...state.selectedGoals, goalId]);
      return { selectedGoals: next, justSaved: false, saveError: null };
    });
  },

  clearGoals: () => {
    set({ selectedGoals: [], justSaved: false, saveError: null });
  },

  persistGoals: async () => {
    const { selectedGoals } = get();
    try {
      const saved = await saveOnboardingGoals(selectedGoals);
      set({
        selectedGoals: saved.goals,
        saveError: null,
      });
      return saved;
    } catch (error) {
      set({
        saveError: error?.message || 'Unable to save morning goals.',
      });
      return null;
    }
  },

  skipPersonalization: async () => {
    set({ selectedGoals: [], saveError: null });
    try {
      await saveOnboardingGoals([]);
    } catch {
      // Non-blocking fallback when skipping personalization
    }
  },

  setWakeTime: ({ hour, minute, period }) => {
    set((state) => ({
      wakeHour: typeof hour === 'number' ? hour : state.wakeHour,
      wakeMinute: typeof minute === 'number' ? minute : state.wakeMinute,
      wakePeriod: period === 'AM' || period === 'PM' ? period : state.wakePeriod,
      justSaved: false,
      saveError: null,
    }));
  },

  toggleRepeatDay: (dayIndex) => {
    if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex > 6) return;
    set((state) => {
      const exists = state.repeatDays.includes(dayIndex);
      const nextDays = exists
        ? state.repeatDays.filter((d) => d !== dayIndex)
        : normalizeRepeatDays([...state.repeatDays, dayIndex]);
      return { repeatDays: nextDays, justSaved: false, saveError: null };
    });
  },

  setPreferredMission: (missionId) => {
    set({
      preferredMission: normalizeMission(missionId),
      justSaved: false,
      saveError: null,
    });
  },

  completeOnboarding: async () => {
    const state = get();
    set({ isSaving: true, saveError: null });
    try {
      const saved = await saveWakePreferences({
        goals: state.selectedGoals,
        wakeHour: state.wakeHour,
        wakeMinute: state.wakeMinute,
        wakePeriod: state.wakePeriod,
        repeatDays: state.repeatDays,
        preferredMission: state.preferredMission,
        onboardingCompleted: true,
      });
      set({
        isSaving: false,
        justSaved: true,
        onboardingCompleted: saved.onboardingCompleted,
        selectedGoals: saved.goals,
        wakeHour: saved.wakeHour,
        wakeMinute: saved.wakeMinute,
        wakePeriod: saved.wakePeriod,
        repeatDays: saved.repeatDays,
        preferredMission: saved.preferredMission,
        lastSavedAt: saved.updatedAt,
        saveError: null,
      });
      return { ok: true, data: saved };
    } catch (error) {
      const message = error?.message || 'Could not save wake-up preferences.';
      set({ isSaving: false, saveError: message, justSaved: false });
      return { ok: false, error: message };
    }
  },

  resetStoreForTesting: () => {
    set({
      hydrated: false,
      isSaving: false,
      saveError: null,
      justSaved: false,
      selectedGoals: [...DEFAULT_WAKE_PREFERENCES.goals],
      wakeHour: DEFAULT_WAKE_PREFERENCES.wakeHour,
      wakeMinute: DEFAULT_WAKE_PREFERENCES.wakeMinute,
      wakePeriod: DEFAULT_WAKE_PREFERENCES.wakePeriod,
      repeatDays: [...DEFAULT_WAKE_PREFERENCES.repeatDays],
      preferredMission: DEFAULT_WAKE_PREFERENCES.preferredMission,
      onboardingCompleted: DEFAULT_WAKE_PREFERENCES.onboardingCompleted,
      lastSavedAt: null,
    });
  },
}));

export default useOnboardingStore;

