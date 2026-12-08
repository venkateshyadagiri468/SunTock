jest.mock('../src/database/database', () => ({
  getAlarmReadiness: jest.fn(async () => ({
    exactAlarmStatus: 'undetermined',
    notificationsStatus: 'undetermined',
    fallbackModeActive: true,
    exactAlarmVerifiedAt: null,
    lastTestAlarmAt: null,
    updatedAt: null,
  })),
  saveAlarmReadiness: jest.fn(async (data) => ({
    exactAlarmStatus: data.exactAlarmStatus || 'undetermined',
    notificationsStatus: data.notificationsStatus || 'undetermined',
    fallbackModeActive:
      typeof data.fallbackModeActive === 'boolean' ? data.fallbackModeActive : true,
    exactAlarmVerifiedAt: data.exactAlarmVerifiedAt ?? null,
    lastTestAlarmAt: data.lastTestAlarmAt ?? null,
    updatedAt: '2026-12-08T12:30:00.000Z',
  })),
}));

jest.mock('../src/services/alarmPermissionsService', () => ({
  checkAlarmPermissions: jest.fn(async () => ({
    exactAlarmStatus: 'authorized',
    notificationsStatus: 'granted',
    fallbackModeActive: false,
  })),
  requestNotificationPermission: jest.fn(async () => ({
    exactAlarmStatus: 'authorized',
    notificationsStatus: 'granted',
    fallbackModeActive: false,
  })),
  openExactAlarmSettings: jest.fn(async () => true),
  openFullScreenIntentSettings: jest.fn(async () => true),
  openBackupAlarmSettings: jest.fn(async () => true),
  triggerTestAlarmNotification: jest.fn(async () => ({
    delivered: true,
    reminderOnly: false,
    notificationId: 'test-1',
  })),
}));

jest.mock('../src/services/testAlarmAudioService', () => ({
  startTestAlarmSound: jest.fn(async () => true),
  stopTestAlarmSound: jest.fn(async () => {}),
}));

import { useAlarmReadinessStore } from '../src/stores/alarmReadinessStore';
import {
  checkAlarmPermissions,
  triggerTestAlarmNotification,
} from '../src/services/alarmPermissionsService';
import {
  startTestAlarmSound,
  stopTestAlarmSound,
} from '../src/services/testAlarmAudioService';

describe('useAlarmReadinessStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAlarmReadinessStore.getState().resetReadinessStoreForTesting();
  });

  test('hydrates readiness and activates standby when permissions granted', async () => {
    await useAlarmReadinessStore.getState().hydrateAndCheckPermissions();

    const state = useAlarmReadinessStore.getState();
    expect(state.hydrated).toBe(true);
    expect(state.exactAlarmStatus).toBe('authorized');
    expect(state.notificationsStatus).toBe('granted');
    expect(state.fallbackModeActive).toBe(false);
  });

  test('activates fallback mode when permissions denied', async () => {
    checkAlarmPermissions.mockResolvedValueOnce({
      exactAlarmStatus: 'denied',
      notificationsStatus: 'denied',
      fallbackModeActive: true,
    });

    await useAlarmReadinessStore.getState().hydrateAndCheckPermissions();
    const state = useAlarmReadinessStore.getState();
    expect(state.fallbackModeActive).toBe(true);
    expect(state.notificationsStatus).toBe('denied');
  });

  test('runs and dismisses test alarm cleanly', async () => {
    await useAlarmReadinessStore.getState().hydrateAndCheckPermissions();

    const ok = await useAlarmReadinessStore.getState().runTestAlarm({
      wakeTimeLabel: '7:00 AM',
      missionTitle: 'Brain Spark',
    });

    expect(ok).toBe(true);
    expect(triggerTestAlarmNotification).toHaveBeenCalled();
    expect(startTestAlarmSound).toHaveBeenCalled();
    expect(useAlarmReadinessStore.getState().testAlarmActive).toBe(true);

    await useAlarmReadinessStore.getState().dismissTestAlarm();
    expect(stopTestAlarmSound).toHaveBeenCalled();
    expect(useAlarmReadinessStore.getState().testAlarmActive).toBe(false);
  });
});

