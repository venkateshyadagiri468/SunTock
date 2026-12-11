import { create } from 'zustand';
import {
  createAlarm,
  deleteAlarm,
  getAlarms,
  setAlarmEnabled,
  updateAlarm,
} from '../database/database';

export const useAlarmsStore = create((set, get) => ({
  alarms: [],
  hydrated: false,
  isLoading: false,
  isSaving: false,
  saveError: null,

  hydrateAlarms: async () => {
    set({ isLoading: true, saveError: null });
    try {
      const alarms = await getAlarms();
      set({
        alarms,
        hydrated: true,
        isLoading: false,
        saveError: null,
      });
      return alarms;
    } catch (error) {
      set({
        hydrated: true,
        isLoading: false,
        saveError: error?.message || 'Unable to load alarms.',
      });
      return [];
    }
  },

  getAlarmById: (id) => {
    const numericId = Number(id);
    return get().alarms.find((alarm) => alarm.id === numericId) || null;
  },

  addAlarm: async (alarmInput) => {
    set({ isSaving: true, saveError: null });
    try {
      const created = await createAlarm(alarmInput);
      set((state) => ({
        alarms: created ? [...state.alarms, created] : state.alarms,
        isSaving: false,
        saveError: null,
      }));
      return { ok: true, data: created };
    } catch (error) {
      const message = error?.message || 'Could not create alarm.';
      set({ isSaving: false, saveError: message });
      return { ok: false, error: message };
    }
  },

  updateAlarm: async (id, alarmInput) => {
    set({ isSaving: true, saveError: null });
    try {
      const updated = await updateAlarm(id, alarmInput);
      if (!updated) {
        throw new Error('Alarm could not be found.');
      }
      set((state) => ({
        alarms: state.alarms.map((alarm) =>
          alarm.id === updated.id ? updated : alarm
        ),
        isSaving: false,
        saveError: null,
      }));
      return { ok: true, data: updated };
    } catch (error) {
      const message = error?.message || 'Could not update alarm.';
      set({ isSaving: false, saveError: message });
      return { ok: false, error: message };
    }
  },

  toggleAlarmEnabled: async (id, enabled) => {
    const numericId = Number(id);
    const previous = get().alarms;

    set((state) => ({
      alarms: state.alarms.map((alarm) =>
        alarm.id === numericId ? { ...alarm, enabled: Boolean(enabled) } : alarm
      ),
      saveError: null,
    }));

    try {
      const updated = await setAlarmEnabled(numericId, enabled);
      if (updated) {
        set((state) => ({
          alarms: state.alarms.map((alarm) =>
            alarm.id === updated.id ? updated : alarm
          ),
        }));
      }
      return { ok: true, data: updated };
    } catch (error) {
      set({
        alarms: previous,
        saveError: error?.message || 'Could not update alarm toggle.',
      });
      return { ok: false, error: error?.message };
    }
  },

  removeAlarm: async (id) => {
    const numericId = Number(id);
    set({ isSaving: true, saveError: null });
    try {
      await deleteAlarm(numericId);
      set((state) => ({
        alarms: state.alarms.filter((alarm) => alarm.id !== numericId),
        isSaving: false,
        saveError: null,
      }));
      return { ok: true };
    } catch (error) {
      const message = error?.message || 'Could not delete alarm.';
      set({ isSaving: false, saveError: message });
      return { ok: false, error: message };
    }
  },

  resetAlarmsStoreForTesting: () => {
    set({
      alarms: [],
      hydrated: false,
      isLoading: false,
      isSaving: false,
      saveError: null,
    });
  },
}));

export default useAlarmsStore;

