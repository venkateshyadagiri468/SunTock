import { Platform } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Notifications from 'expo-notifications';
import {
  checkAlarmPermissions,
  openExactAlarmSettings,
  requestNotificationPermission,
  triggerTestAlarmNotification,
} from '../src/services/alarmPermissionsService';
import { ALARM_PERMISSION_STATES } from '../src/constants/onboarding';

describe('alarmPermissionsService', () => {
  const originalOS = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = 'android';
  });

  afterAll(() => {
    Platform.OS = originalOS;
  });

  test('reports needs_setup and active fallback on Android until exact alarm is verified', async () => {
    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      granted: true,
    });

    const beforeVerify = await checkAlarmPermissions({ exactAlarmVerifiedAt: null });
    expect(beforeVerify.notificationsStatus).toBe(ALARM_PERMISSION_STATES.GRANTED);
    expect(beforeVerify.exactAlarmStatus).toBe(ALARM_PERMISSION_STATES.NEEDS_SETUP);
    expect(beforeVerify.fallbackModeActive).toBe(true);

    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      granted: true,
    });
    const afterVerify = await checkAlarmPermissions({
      exactAlarmVerifiedAt: '2026-12-08T12:00:00.000Z',
    });
    expect(afterVerify.exactAlarmStatus).toBe(ALARM_PERMISSION_STATES.AUTHORIZED);
    expect(afterVerify.fallbackModeActive).toBe(false);
  });

  test('authorizes iOS AlarmKit/notification readiness directly when notifications granted', async () => {
    Platform.OS = 'ios';
    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      granted: true,
    });

    const iosStatus = await checkAlarmPermissions();
    expect(iosStatus.notificationsStatus).toBe(ALARM_PERMISSION_STATES.GRANTED);
    expect(iosStatus.exactAlarmStatus).toBe(ALARM_PERMISSION_STATES.AUTHORIZED);
    expect(iosStatus.fallbackModeActive).toBe(false);
  });

  test('requests notification permission and creates Android alarm channel', async () => {
    Notifications.requestPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      granted: true,
    });
    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      granted: true,
    });

    const result = await requestNotificationPermission({
      exactAlarmVerifiedAt: '2026-12-08T12:00:00.000Z',
    });
    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalled();
    expect(result.notificationsStatus).toBe(ALARM_PERMISSION_STATES.GRANTED);
    expect(result.fallbackModeActive).toBe(false);
  });

  test('opens Android exact alarm settings via IntentLauncher', async () => {
    const opened = await openExactAlarmSettings();
    expect(opened).toBe(true);
    expect(IntentLauncher.startActivityAsync).toHaveBeenCalledWith(
      'android.settings.REQUEST_SCHEDULE_EXACT_ALARM',
      expect.objectContaining({ data: 'package:com.suntock.app' })
    );
  });

  test('dispatches test alarm notification when granted and degrades cleanly when denied', async () => {
    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      granted: true,
    });
    const sent = await triggerTestAlarmNotification({
      wakeTimeLabel: '7:00 AM',
      missionTitle: 'Brain Spark',
    });
    expect(sent.delivered).toBe(true);
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalled();

    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'denied',
      granted: false,
      canAskAgain: false,
    });
    const denied = await triggerTestAlarmNotification({
      wakeTimeLabel: '7:00 AM',
      missionTitle: 'Brain Spark',
    });
    expect(denied.delivered).toBe(false);
    expect(denied.reminderOnly).toBe(true);
  });
});

