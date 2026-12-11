import colors from '../theme/colors';

export const TEST_ALARM_STATES = [
  {
    id: 'countdown',
    chipLabel: 'Countdown',
    title: 'Test alarm in 0:03',
    body: 'Keep sound on. This test verifies delivery without recording a morning streak.',
    iconName: 'timer-outline',
    iconColor: '#14213D',
    iconBg: colors.softYellow,
  },
  {
    id: 'ringing',
    chipLabel: 'Ringing',
    title: 'Test alarm ringing',
    body: 'Sunrise chime playing and wake alert active. Tap stop below to verify completion.',
    iconName: 'notifications-outline',
    iconColor: '#B45309',
    iconBg: colors.softYellow,
  },
  {
    id: 'success',
    chipLabel: 'Success',
    title: 'Test alarm verified',
    body: 'Delivery and sunrise chime worked cleanly without changing your wake history.',
    iconName: 'checkmark-circle-outline',
    iconColor: colors.success,
    iconBg: colors.softMint,
  },
  {
    id: 'failed',
    chipLabel: 'Failed',
    title: 'Test alarm failed',
    body: 'Sound or notification delivery did not finish. Check device volume and retry.',
    iconName: 'alert-circle-outline',
    iconColor: colors.error,
    iconBg: colors.dangerSurface,
  },
  {
    id: 'denied',
    chipLabel: 'Denied',
    title: 'Alarm permission denied',
    body: 'Notifications are blocked. Reminder-only mode stays active until permission is granted.',
    iconName: 'notifications-off-outline',
    iconColor: '#B45309',
    iconBg: colors.softPeach,
  },
  {
    id: 'canceled',
    chipLabel: 'Canceled',
    title: 'Test alarm canceled',
    body: 'Stopped before completion. No wake log or morning streak was recorded.',
    iconName: 'close-circle-outline',
    iconColor: colors.secondaryText,
    iconBg: colors.primaryBlueSoft,
  },
];

export const ALARM_SOUNDS = [
  {
    id: 'morning_chime',
    title: 'Morning Chime',
    subtitle: 'Warm rising bell melody',
  },
  {
    id: 'sunrise_bells',
    title: 'Sunrise Bells',
    subtitle: 'Bright crisp acoustic chimes',
  },
  {
    id: 'soft_harp',
    title: 'Soft Harp',
    subtitle: 'Gentle harmonic pluck',
  },
  {
    id: 'calm_stream',
    title: 'Calm Stream',
    subtitle: 'Ambient dawn tones',
  },
];

export const SNOOZE_OPTIONS = [
  { minutes: 0, label: 'Off' },
  { minutes: 5, label: '5 min' },
  { minutes: 10, label: '10 min' },
  { minutes: 15, label: '15 min' },
];

export const DEFAULT_ALARM_VALUES = {
  label: 'Weekday Wake-up',
  wakeHour: 7,
  wakeMinute: 0,
  wakePeriod: 'AM',
  repeatDays: [1, 2, 3, 4, 5],
  missionId: 'brain_spark',
  soundId: 'morning_chime',
  snoozeMinutes: 0,
  enabled: true,
};

