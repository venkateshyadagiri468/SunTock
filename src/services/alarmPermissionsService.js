import { Linking, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Notifications from 'expo-notifications';
import { ALARM_PERMISSION_STATES } from '../constants/onboarding';

export const ALARM_CHANNEL_ID = 'suntock-alarms';

function withTimeout(promise, ms = 3000) {
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error('Permission check timed out')), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
  });
}

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
} catch {
  // Safe fallback in test or unsupported environments
}

export function isExpoGoClient() {
  return (
    Constants?.executionEnvironment === 'storeClient' ||
    Constants?.appOwnership === 'expo'
  );
}

function getAndroidPackageName() {
  if (isExpoGoClient()) {
    return 'host.exp.exponent';
  }
  return Constants?.expoConfig?.android?.package || 'com.suntock.app';
}

export function mapNotificationPermissionStatus(response) {
  if (!response) {
    return ALARM_PERMISSION_STATES.UNDETERMINED;
  }

  if (
    response.granted ||
    response.status === 'granted' ||
    response.ios?.status === Notifications.IosAuthorizationStatus?.AUTHORIZED ||
    response.ios?.status === Notifications.IosAuthorizationStatus?.PROVISIONAL
  ) {
    return ALARM_PERMISSION_STATES.GRANTED;
  }

  if (response.status === 'denied' || response.canAskAgain === false) {
    return ALARM_PERMISSION_STATES.DENIED;
  }

  return ALARM_PERMISSION_STATES.UNDETERMINED;
}

export async function ensureAlarmNotificationChannel() {
  if (Platform.OS !== 'android') return null;

  const baseConfig = {
    name: 'SunTock Sunrise Alarms',
    importance: Notifications.AndroidImportance.MAX,
    bypassDnd: true,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    vibrationPattern: [0, 280, 140, 280],
    lightColor: '#FFC83D',
  };

  try {
    return await Notifications.setNotificationChannelAsync(ALARM_CHANNEL_ID, {
      ...baseConfig,
      sound: isExpoGoClient() ? 'default' : 'sunrise-chime.wav',
    });
  } catch {
    try {
      return await Notifications.setNotificationChannelAsync(ALARM_CHANNEL_ID, {
        ...baseConfig,
        sound: 'default',
      });
    } catch {
      return null;
    }
  }
}

export async function checkAlarmPermissions({ exactAlarmVerifiedAt = null } = {}) {
  try {
    const response = await withTimeout(Notifications.getPermissionsAsync(), 2500);
    const notificationsStatus = mapNotificationPermissionStatus(response);

    if (notificationsStatus === ALARM_PERMISSION_STATES.GRANTED) {
      await ensureAlarmNotificationChannel();
    }

    let exactAlarmStatus = ALARM_PERMISSION_STATES.UNDETERMINED;
    if (notificationsStatus === ALARM_PERMISSION_STATES.DENIED) {
      exactAlarmStatus = ALARM_PERMISSION_STATES.DENIED;
    } else if (Platform.OS === 'ios') {
      exactAlarmStatus =
        notificationsStatus === ALARM_PERMISSION_STATES.GRANTED
          ? ALARM_PERMISSION_STATES.AUTHORIZED
          : ALARM_PERMISSION_STATES.UNDETERMINED;
    } else if (Platform.OS === 'android') {
      if (notificationsStatus === ALARM_PERMISSION_STATES.GRANTED) {
        exactAlarmStatus = exactAlarmVerifiedAt
          ? ALARM_PERMISSION_STATES.AUTHORIZED
          : ALARM_PERMISSION_STATES.NEEDS_SETUP;
      } else {
        exactAlarmStatus = ALARM_PERMISSION_STATES.NEEDS_SETUP;
      }
    } else if (notificationsStatus === ALARM_PERMISSION_STATES.GRANTED) {
      exactAlarmStatus = ALARM_PERMISSION_STATES.AUTHORIZED;
    }

    const fallbackModeActive = !(
      notificationsStatus === ALARM_PERMISSION_STATES.GRANTED &&
      exactAlarmStatus === ALARM_PERMISSION_STATES.AUTHORIZED
    );

    return {
      notificationsStatus,
      exactAlarmStatus,
      fallbackModeActive,
      rawPermissionResponse: response,
    };
  } catch {
    return {
      notificationsStatus: ALARM_PERMISSION_STATES.UNDETERMINED,
      exactAlarmStatus: ALARM_PERMISSION_STATES.NEEDS_SETUP,
      fallbackModeActive: true,
      rawPermissionResponse: null,
    };
  }
}

export async function requestNotificationPermission({
  exactAlarmVerifiedAt = null,
} = {}) {
  try {
    const response = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });

    const notificationsStatus = mapNotificationPermissionStatus(response);
    if (notificationsStatus === ALARM_PERMISSION_STATES.GRANTED) {
      await ensureAlarmNotificationChannel();
    }

    const latest = await checkAlarmPermissions({ exactAlarmVerifiedAt });
    return {
      ...latest,
      notificationsStatus,
    };
  } catch {
    return checkAlarmPermissions({ exactAlarmVerifiedAt });
  }
}

async function openAndroidActivityWithFallback(action, fallbackAction = null) {
  const pkg = getAndroidPackageName();
  try {
    await IntentLauncher.startActivityAsync(action, {
      data: `package:${pkg}`,
    });
    return true;
  } catch {
    if (fallbackAction) {
      try {
        await IntentLauncher.startActivityAsync(fallbackAction, {
          extra: { 'android.provider.extra.APP_PACKAGE': pkg },
        });
        return true;
      } catch {
        // Fall through to app settings
      }
    }
    try {
      await Linking.openSettings();
      return true;
    } catch {
      return false;
    }
  }
}

export async function openExactAlarmSettings() {
  if (Platform.OS === 'android') {
    const action =
      IntentLauncher.ActivityAction?.REQUEST_SCHEDULE_EXACT_ALARM ||
      'android.settings.REQUEST_SCHEDULE_EXACT_ALARM';
    return openAndroidActivityWithFallback(
      action,
      IntentLauncher.ActivityAction?.APP_NOTIFICATION_SETTINGS
    );
  }

  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}

export async function openFullScreenIntentSettings() {
  if (Platform.OS === 'android') {
    return openAndroidActivityWithFallback(
      'android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT',
      IntentLauncher.ActivityAction?.APP_NOTIFICATION_SETTINGS ||
        'android.settings.APP_NOTIFICATION_SETTINGS'
    );
  }

  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}

export async function openBackupAlarmSettings() {
  if (Platform.OS === 'android') {
    const zenAction =
      IntentLauncher.ActivityAction?.ZEN_MODE_PRIORITY_SETTINGS ||
      'android.settings.ZEN_MODE_PRIORITY_SETTINGS';
    return openAndroidActivityWithFallback(
      zenAction,
      IntentLauncher.ActivityAction?.APPLICATION_DETAILS_SETTINGS
    );
  }

  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}

export async function triggerTestAlarmNotification({
  wakeTimeLabel,
  missionTitle,
  reminderOnly = false,
}) {
  try {
    if (Platform.OS === 'android') {
      await ensureAlarmNotificationChannel();
    }

    const permission = await Notifications.getPermissionsAsync();
    const status = mapNotificationPermissionStatus(permission);
    if (status !== ALARM_PERMISSION_STATES.GRANTED) {
      return {
        delivered: false,
        reminderOnly: true,
        notificationId: null,
      };
    }

    const trigger =
      Platform.OS === 'android' ? { channelId: ALARM_CHANNEL_ID } : null;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: reminderOnly
          ? 'SunTock Test Reminder'
          : `SunTock Test Alarm · ${wakeTimeLabel}`,
        body: reminderOnly
          ? `Reminder-only fallback preview for your ${missionTitle} mission.`
          : `Sunrise test ready! Your ${missionTitle} wake-up mission is armed.`,
        sound: reminderOnly ? undefined : 'sunrise-chime.wav',
        priority: Notifications.AndroidNotificationPriority?.MAX,
        data: { type: 'suntock_test_alarm' },
      },
      trigger,
    });

    return {
      delivered: true,
      reminderOnly,
      notificationId,
    };
  } catch {
    return {
      delivered: false,
      reminderOnly: true,
      notificationId: null,
    };
  }
}

