import { create } from 'zustand';
import {
  ALARM_PERMISSION_STATES,
  DEFAULT_ALARM_READINESS,
} from '../constants/onboarding';
import {
  getAlarmReadiness,
  saveAlarmReadiness,
} from '../database/database';
import {
  checkAlarmPermissions,
  openBackupAlarmSettings,
  openExactAlarmSettings,
  openFullScreenIntentSettings,
  requestNotificationPermission,
  triggerTestAlarmNotification,
} from '../services/alarmPermissionsService';
import {
  startTestAlarmSound,
  stopTestAlarmSound,
} from '../services/testAlarmAudioService';

export const useAlarmReadinessStore = create((set, get) => ({
  hydrated: false,
  isChecking: false,
  isTestingAlarm: false,
  testAlarmActive: false,
  testAlarmResult: null,
  testAlarmError: null,

  exactAlarmStatus: DEFAULT_ALARM_READINESS.exactAlarmStatus,
  notificationsStatus: DEFAULT_ALARM_READINESS.notificationsStatus,
  fallbackModeActive: DEFAULT_ALARM_READINESS.fallbackModeActive,
  exactAlarmVerifiedAt: DEFAULT_ALARM_READINESS.exactAlarmVerifiedAt,
  lastTestAlarmAt: DEFAULT_ALARM_READINESS.lastTestAlarmAt,

  hydrateAndCheckPermissions: async () => {
    set({ isChecking: true });
    try {
      const stored = await getAlarmReadiness();
      const live = await checkAlarmPermissions({
        exactAlarmVerifiedAt: stored.exactAlarmVerifiedAt,
      });

      const saved = await saveAlarmReadiness({
        exactAlarmStatus: live.exactAlarmStatus,
        notificationsStatus: live.notificationsStatus,
        fallbackModeActive: live.fallbackModeActive,
        exactAlarmVerifiedAt: stored.exactAlarmVerifiedAt,
        lastTestAlarmAt: stored.lastTestAlarmAt,
      });

      set({
        hydrated: true,
        isChecking: false,
        exactAlarmStatus: saved.exactAlarmStatus,
        notificationsStatus: saved.notificationsStatus,
        fallbackModeActive: saved.fallbackModeActive,
        exactAlarmVerifiedAt: saved.exactAlarmVerifiedAt,
        lastTestAlarmAt: saved.lastTestAlarmAt,
      });

      return saved;
    } catch {
      set({ hydrated: true, isChecking: false });
      return null;
    }
  },

  refreshLivePermissions: async () => {
    const { exactAlarmVerifiedAt } = get();
    set({ isChecking: true });
    try {
      const live = await checkAlarmPermissions({ exactAlarmVerifiedAt });
      const saved = await saveAlarmReadiness({
        exactAlarmStatus: live.exactAlarmStatus,
        notificationsStatus: live.notificationsStatus,
        fallbackModeActive: live.fallbackModeActive,
        exactAlarmVerifiedAt,
      });
      set({
        isChecking: false,
        exactAlarmStatus: saved.exactAlarmStatus,
        notificationsStatus: saved.notificationsStatus,
        fallbackModeActive: saved.fallbackModeActive,
      });
      return saved;
    } catch {
      set({ isChecking: false });
      return null;
    }
  },

  requestNotifications: async () => {
    const { notificationsStatus, exactAlarmVerifiedAt } = get();
    if (notificationsStatus === ALARM_PERMISSION_STATES.DENIED) {
      await openFullScreenIntentSettings();
      return get().refreshLivePermissions();
    }

    set({ isChecking: true });
    try {
      const result = await requestNotificationPermission({
        exactAlarmVerifiedAt,
      });
      const saved = await saveAlarmReadiness({
        exactAlarmStatus: result.exactAlarmStatus,
        notificationsStatus: result.notificationsStatus,
        fallbackModeActive: result.fallbackModeActive,
        exactAlarmVerifiedAt,
      });
      set({
        isChecking: false,
        exactAlarmStatus: saved.exactAlarmStatus,
        notificationsStatus: saved.notificationsStatus,
        fallbackModeActive: saved.fallbackModeActive,
      });
      return saved;
    } catch {
      set({ isChecking: false });
      return null;
    }
  },

  authorizeExactAlarm: async () => {
    const current = get();
    let notificationsStatus = current.notificationsStatus;
    let verifiedAt = current.exactAlarmVerifiedAt;

    if (notificationsStatus === ALARM_PERMISSION_STATES.UNDETERMINED) {
      const requested = await requestNotificationPermission({
        exactAlarmVerifiedAt: verifiedAt,
      });
      notificationsStatus = requested.notificationsStatus;
    }

    const opened = await openExactAlarmSettings();
    if (opened && notificationsStatus === ALARM_PERMISSION_STATES.GRANTED) {
      verifiedAt = new Date().toISOString();
    }

    const live = await checkAlarmPermissions({
      exactAlarmVerifiedAt: verifiedAt,
    });
    const saved = await saveAlarmReadiness({
      exactAlarmStatus: live.exactAlarmStatus,
      notificationsStatus: live.notificationsStatus,
      fallbackModeActive: live.fallbackModeActive,
      exactAlarmVerifiedAt: verifiedAt,
    });

    set({
      exactAlarmStatus: saved.exactAlarmStatus,
      notificationsStatus: saved.notificationsStatus,
      fallbackModeActive: saved.fallbackModeActive,
      exactAlarmVerifiedAt: saved.exactAlarmVerifiedAt,
    });
    return saved;
  },

  openGuidanceSettings: async () => {
    return openBackupAlarmSettings();
  },

  runTestAlarm: async ({ wakeTimeLabel, missionTitle }) => {
    set({ isTestingAlarm: true, testAlarmError: null });
    try {
      let state = get();
      if (state.notificationsStatus === ALARM_PERMISSION_STATES.UNDETERMINED) {
        await state.requestNotifications();
        state = get();
      }

      const reminderOnly =
        state.notificationsStatus !== ALARM_PERMISSION_STATES.GRANTED;

      const [notifResult, soundStarted] = await Promise.all([
        triggerTestAlarmNotification({
          wakeTimeLabel,
          missionTitle,
          reminderOnly,
        }),
        startTestAlarmSound(),
      ]);

      const now = new Date().toISOString();
      await saveAlarmReadiness({
        lastTestAlarmAt: now,
      });

      set({
        isTestingAlarm: false,
        testAlarmActive: true,
        lastTestAlarmAt: now,
        testAlarmResult: {
          ...notifResult,
          soundStarted,
          wakeTimeLabel,
          missionTitle,
        },
      });
      return true;
    } catch (error) {
      set({
        isTestingAlarm: false,
        testAlarmError: error?.message || 'Unable to launch test alarm.',
      });
      return false;
    }
  },

  dismissTestAlarm: async () => {
    await stopTestAlarmSound();
    set({
      testAlarmActive: false,
    });
  },

  resetReadinessStoreForTesting: () => {
    set({
      hydrated: false,
      isChecking: false,
      isTestingAlarm: false,
      testAlarmActive: false,
      testAlarmResult: null,
      testAlarmError: null,
      exactAlarmStatus: DEFAULT_ALARM_READINESS.exactAlarmStatus,
      notificationsStatus: DEFAULT_ALARM_READINESS.notificationsStatus,
      fallbackModeActive: DEFAULT_ALARM_READINESS.fallbackModeActive,
      exactAlarmVerifiedAt: DEFAULT_ALARM_READINESS.exactAlarmVerifiedAt,
      lastTestAlarmAt: DEFAULT_ALARM_READINESS.lastTestAlarmAt,
    });
  },
}));

export default useAlarmReadinessStore;

