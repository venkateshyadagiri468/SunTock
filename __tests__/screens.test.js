import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockSearchParams = {};

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    replace: mockReplace,
  }),
  useLocalSearchParams: () => mockSearchParams,
}));

jest.mock('../src/database/database', () => ({
  initializeDatabase: jest.fn(async () => ({})),
  getOnboardingPreferences: jest.fn(async () => ({
    goals: [],
    wakeHour: 7,
    wakeMinute: 0,
    wakePeriod: 'AM',
    repeatDays: [1, 2, 3, 4, 5],
    preferredMission: 'brain_spark',
    onboardingCompleted: false,
    updatedAt: null,
  })),
  saveOnboardingGoals: jest.fn(async (goals) => ({ goals })),
  saveWakePreferences: jest.fn(async (prefs) => ({
    ...prefs,
    onboardingCompleted: true,
    updatedAt: '2026-12-08T12:00:00.000Z',
  })),
  getAlarmReadiness: jest.fn(async () => ({
    exactAlarmStatus: 'undetermined',
    notificationsStatus: 'undetermined',
    fallbackModeActive: true,
    exactAlarmVerifiedAt: null,
    lastTestAlarmAt: null,
    updatedAt: null,
  })),
  saveAlarmReadiness: jest.fn(async (data) => ({
    exactAlarmStatus: data.exactAlarmStatus || 'authorized',
    notificationsStatus: data.notificationsStatus || 'granted',
    fallbackModeActive:
      typeof data.fallbackModeActive === 'boolean' ? data.fallbackModeActive : false,
    exactAlarmVerifiedAt: data.exactAlarmVerifiedAt ?? null,
    lastTestAlarmAt: data.lastTestAlarmAt ?? null,
    updatedAt: '2026-12-08T12:30:00.000Z',
  })),
  getAlarms: jest.fn(async () => []),
  createAlarm: jest.fn(async (input) => ({
    id: 1,
    ...input,
    createdAt: '2026-12-11T05:00:00.000Z',
    updatedAt: '2026-12-11T05:00:00.000Z',
  })),
  updateAlarm: jest.fn(async (id, input) => ({
    id: Number(id),
    ...input,
    createdAt: '2026-12-11T05:00:00.000Z',
    updatedAt: '2026-12-11T05:05:00.000Z',
  })),
  setAlarmEnabled: jest.fn(async (id, enabled) => ({
    id: Number(id),
    label: 'Weekday Wake-up',
    wakeHour: 7,
    wakeMinute: 0,
    wakePeriod: 'AM',
    repeatDays: [1, 2, 3, 4, 5],
    missionId: 'brain_spark',
    soundId: 'morning_chime',
    snoozeMinutes: 0,
    enabled,
  })),
  deleteAlarm: jest.fn(async (id) => ({ deleted: true, id: Number(id) })),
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
    notificationId: 'notif-1',
  })),
}));

jest.mock('../src/services/testAlarmAudioService', () => ({
  startTestAlarmSound: jest.fn(async () => true),
  stopTestAlarmSound: jest.fn(async () => {}),
}));

import AnimatedSplashScreen from '../app/index';
import WelcomeScreen from '../app/onboarding/welcome';
import HowItWorksScreen from '../app/onboarding/how-it-works';
import PersonalizationScreen from '../app/onboarding/personalization';
import WakePreferencesScreen from '../app/onboarding/wake-preferences';
import AlarmPermissionsScreen from '../app/onboarding/alarm-permissions';
import TestAlarmScreen from '../app/onboarding/test-alarm';
import AlarmsDashboardScreen from '../app/(tabs)/alarms';
import EditAlarmScreen from '../app/alarms/edit';
import {
  createAlarm,
  deleteAlarm,
  saveOnboardingGoals,
  saveWakePreferences,
  updateAlarm,
} from '../src/database/database';
import {
  openBackupAlarmSettings,
  openExactAlarmSettings,
} from '../src/services/alarmPermissionsService';
import {
  startTestAlarmSound,
  stopTestAlarmSound,
} from '../src/services/testAlarmAudioService';
import { useOnboardingStore } from '../src/stores/onboardingStore';
import { useAlarmReadinessStore } from '../src/stores/alarmReadinessStore';
import { useAlarmsStore } from '../src/stores/alarmsStore';

describe('SunTock Screens (A01–A07, B02 & B04)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = {};
    useOnboardingStore.getState().resetStoreForTesting();
    useAlarmReadinessStore.getState().resetReadinessStoreForTesting();
    useAlarmsStore.getState().resetAlarmsStoreForTesting();
  });

  test('A01 Animated Splash renders SunTock emblem, tagline, dynamic greeting CTA, and enters A02 Welcome', async () => {
    const hourSpy = jest.spyOn(Date.prototype, 'getHours').mockReturnValue(19);

    try {
      const { getByText, getByLabelText, getByTestId } = await render(
        <AnimatedSplashScreen />
      );

      expect(getByLabelText('SunTock rising sun clock emblem')).toBeTruthy();
      expect(getByText('SunTock')).toBeTruthy();
      expect(getByText('Wake up. Shine on.')).toBeTruthy();
      expect(getByText('Enter evening')).toBeTruthy();

      await fireEvent.press(getByTestId('splash-enter-morning'));
      expect(mockReplace).toHaveBeenCalledWith('/onboarding/welcome');
    } finally {
      hourSpy.mockRestore();
    }
  });

  test('A02 Welcome renders copy and navigates via Get started and Skip', async () => {
    const { getByText, getByTestId } = await render(<WelcomeScreen />);

    expect(getByText('Wake up. Shine on.')).toBeTruthy();
    expect(getByText(/Your mornings,\s*reimagined\./)).toBeTruthy();

    await fireEvent.press(getByTestId('welcome-get-started'));
    expect(mockPush).toHaveBeenCalledWith('/onboarding/how-it-works');

    await fireEvent.press(getByText('Skip'));
    expect(mockPush).toHaveBeenCalledWith('/onboarding/wake-preferences');
  });

  test('A03 How SunTock Works renders 3 step cards and handles navigation', async () => {
    const { getByText, getByLabelText, getByTestId } = await render(<HowItWorksScreen />);

    expect(getByText(/How SunTock\s*works/)).toBeTruthy();
    expect(getByText('Set your alarm')).toBeTruthy();
    expect(getByText('Complete a mission')).toBeTruthy();
    expect(getByText('Build your routine')).toBeTruthy();

    await fireEvent.press(getByLabelText('Go back'));
    expect(mockBack).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByTestId('how-it-works-continue'));
    expect(mockPush).toHaveBeenCalledWith('/onboarding/personalization');

    await fireEvent.press(getByText('Skip'));
    expect(mockPush).toHaveBeenCalledWith('/onboarding/wake-preferences');
  });

  test('A04 Personalization supports multi-select, zero-selection Continue, and Skip without saving', async () => {
    const { getByText, getByTestId } = await render(<PersonalizationScreen />);

    expect(getByText(/What brings\s*you to SunTock\?/)).toBeTruthy();

    // Continue works with zero goals selected
    await fireEvent.press(getByTestId('personalization-continue'));
    await waitFor(() => {
      expect(saveOnboardingGoals).toHaveBeenCalledWith([]);
      expect(mockPush).toHaveBeenCalledWith('/onboarding/wake-preferences');
    });

    jest.clearAllMocks();

    // Select two goals, then Skip discards them
    await fireEvent.press(getByTestId('goal-card-stop_snooze'));
    await fireEvent.press(getByTestId('goal-card-wake_on_time'));
    expect(useOnboardingStore.getState().selectedGoals).toEqual([
      'stop_snooze',
      'wake_on_time',
    ]);

    await fireEvent.press(getByText('Skip'));
    await waitFor(() => {
      expect(useOnboardingStore.getState().selectedGoals).toEqual([]);
      expect(saveOnboardingGoals).toHaveBeenCalledWith([]);
      expect(mockPush).toHaveBeenCalledWith('/onboarding/wake-preferences');
    });
  });

  test('A05 Wake-up Preferences configures time, AM/PM, independent S/S days, mission, and navigates to A06', async () => {
    const { getByText, getByTestId } = await render(<WakePreferencesScreen />);

    expect(getByText('When do you wake up?')).toBeTruthy();
    expect(getByText('7')).toBeTruthy();
    expect(getByText('00')).toBeTruthy();

    // Change hour, minute, and period
    await fireEvent.press(getByTestId('hour-increment'));
    await fireEvent.press(getByTestId('minute-increment'));
    await fireEvent.press(getByTestId('period-PM'));
    expect(getByText('8')).toBeTruthy();
    expect(getByText('01')).toBeTruthy();

    // Toggle Sunday (sun) on and Saturday (sat) independently
    await fireEvent.press(getByTestId('day-pill-sun'));
    expect(useOnboardingStore.getState().repeatDays).toEqual([0, 1, 2, 3, 4, 5]);
    await fireEvent.press(getByTestId('day-pill-sat'));
    expect(useOnboardingStore.getState().repeatDays).toEqual([0, 1, 2, 3, 4, 5, 6]);
    await fireEvent.press(getByTestId('day-pill-sun'));
    expect(useOnboardingStore.getState().repeatDays).toEqual([1, 2, 3, 4, 5, 6]);

    // Select Pattern Recall mission (single selection)
    await fireEvent.press(getByTestId('mission-chip-pattern_recall'));
    expect(useOnboardingStore.getState().preferredMission).toBe('pattern_recall');

    // Save preferences and navigate to A06
    await fireEvent.press(getByTestId('wake-preferences-continue'));
    await waitFor(() => {
      expect(saveWakePreferences).toHaveBeenCalledWith({
        goals: [],
        wakeHour: 8,
        wakeMinute: 1,
        wakePeriod: 'PM',
        repeatDays: [1, 2, 3, 4, 5, 6],
        preferredMission: 'pattern_recall',
        onboardingCompleted: true,
      });
      expect(mockPush).toHaveBeenCalledWith('/onboarding/alarm-permissions');
    });
  });

  test('A06 Alarm Permissions displays readiness rows, guidance, and opens A07 Test Alarm', async () => {
    const { getByText, getByTestId, getByLabelText } = await render(
      <AlarmPermissionsScreen />
    );

    await waitFor(() => {
      expect(getByText('Alarm readiness')).toBeTruthy();
      expect(getByText('Native AlarmKit / Exact Alarm')).toBeTruthy();
      expect(getByText('Notifications & full-screen')).toBeTruthy();
      expect(getByText('Permission-denied fallback')).toBeTruthy();
      expect(getByText('Backup alarm guidance')).toBeTruthy();
      expect(getByText('Authorized')).toBeTruthy();
      expect(getByText('Granted')).toBeTruthy();
      expect(getByText('Standby')).toBeTruthy();
    });

    await fireEvent.press(getByTestId('readiness-row-exact-alarm'));
    expect(openExactAlarmSettings).toHaveBeenCalled();

    await fireEvent.press(getByTestId('backup-guidance-banner'));
    expect(openBackupAlarmSettings).toHaveBeenCalled();

    await fireEvent.press(getByTestId('alarm-permissions-run-test'));
    expect(mockPush).toHaveBeenCalledWith('/onboarding/test-alarm');

    await fireEvent.press(getByLabelText('Go back'));
    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  test('A07 Test Alarm previews all 6 states and navigates to Alarms Dashboard', async () => {
    const { getByText, getByTestId } = await render(<TestAlarmScreen />);

    expect(getByText('Does not affect wake history')).toBeTruthy();
    expect(getByText('Test your alarm')).toBeTruthy();
    expect(getByText(/Test alarm in 0:0[1-3]/)).toBeTruthy();

    await fireEvent.press(getByTestId('test-state-chip-ringing'));
    await waitFor(() => {
      expect(getByText('Test alarm ringing')).toBeTruthy();
      expect(startTestAlarmSound).toHaveBeenCalled();
    });

    await fireEvent.press(getByTestId('a07-stop-ringing'));
    expect(stopTestAlarmSound).toHaveBeenCalled();
    expect(getByText('Test alarm verified')).toBeTruthy();

    await fireEvent.press(getByTestId('test-state-chip-failed'));
    expect(getByText('Test alarm failed')).toBeTruthy();

    await fireEvent.press(getByTestId('test-state-chip-denied'));
    expect(getByText('Alarm permission denied')).toBeTruthy();

    await fireEvent.press(getByTestId('test-state-chip-canceled'));
    expect(getByText('Test alarm canceled')).toBeTruthy();

    await fireEvent.press(getByTestId('a07-go-dashboard'));
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/(tabs)/alarms');
    });
  });

  test('B02 Empty Alarms renders illustration, CTAs, and routes to Create alarm and Mission demo', async () => {
    const { getByText, getByTestId } = await render(<AlarmsDashboardScreen />);

    expect(getByText('SunTock')).toBeTruthy();
    expect(getByText(/Let's plan your first\s*morning\./)).toBeTruthy();

    await fireEvent.press(getByTestId('b02-create-alarm'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/alarms/edit',
      params: { mode: 'create' },
    });

    await fireEvent.press(getByTestId('b02-mission-demo'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/missions');
  });

  test('B04 Edit Alarm updates, toggles, and deletes an existing alarm cleanly', async () => {
    useAlarmsStore.setState({
      hydrated: true,
      alarms: [
        {
          id: 1,
          label: 'Weekday Wake-up',
          wakeHour: 7,
          wakeMinute: 0,
          wakePeriod: 'AM',
          repeatDays: [1, 2, 3, 4, 5],
          missionId: 'brain_spark',
          soundId: 'morning_chime',
          snoozeMinutes: 0,
          enabled: true,
        },
      ],
    });
    mockSearchParams = { id: '1' };

    const { getByText, getByTestId } = await render(<EditAlarmScreen />);

    expect(getByText('Edit alarm')).toBeTruthy();
    expect(getByText('Armed · Native AlarmKit')).toBeTruthy();
    expect(getByText('7:00')).toBeTruthy();
    expect(getByText('Weekday Wake-up')).toBeTruthy();
    expect(getByText('M T W T F')).toBeTruthy();
    expect(getByText('Brain Spark')).toBeTruthy();
    expect(getByText('Morning Chime')).toBeTruthy();
    expect(getByText('Off')).toBeTruthy();

    // Pick Snooze 5 min and Save Update
    await fireEvent.press(getByTestId('edit-row-snooze'));
    await fireEvent.press(getByTestId('snooze-option-5'));
    expect(getByText('5 min')).toBeTruthy();

    await fireEvent.press(getByTestId('edit-alarm-save'));
    await waitFor(() => {
      expect(updateAlarm).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          label: 'Weekday Wake-up',
          snoozeMinutes: 5,
        })
      );
      expect(mockBack).toHaveBeenCalled();
    });

    // Delete flow
    await fireEvent.press(getByTestId('edit-alarm-delete'));
    await fireEvent.press(getByTestId('confirm-delete-alarm'));
    await waitFor(() => {
      expect(deleteAlarm).toHaveBeenCalledWith(1);
    });
  });

  test('B04 New alarm creates an alarm pre-filled from onboarding preferences', async () => {
    mockSearchParams = { mode: 'create' };
    useOnboardingStore.setState({
      wakeHour: 6,
      wakeMinute: 45,
      wakePeriod: 'AM',
      repeatDays: [1, 2, 3, 4, 5],
      preferredMission: 'pattern_recall',
    });

    const { getByText, getByTestId } = await render(<EditAlarmScreen />);
    expect(getByText('New alarm')).toBeTruthy();
    expect(getByText('6:45')).toBeTruthy();
    expect(getByText('Pattern Recall')).toBeTruthy();

    await fireEvent.press(getByTestId('edit-alarm-save'));
    await waitFor(() => {
      expect(createAlarm).toHaveBeenCalledWith(
        expect.objectContaining({
          wakeHour: 6,
          wakeMinute: 45,
          wakePeriod: 'AM',
          missionId: 'pattern_recall',
        })
      );
    });
  });
});
