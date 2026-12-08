import colors from '../theme/colors';

export const ONBOARDING_TOTAL_STEPS = 6;

export const HOW_IT_WORKS_STEPS = [
  {
    id: 'set-alarm',
    number: '1',
    title: 'Set your alarm',
    description: 'Pick your wake-up time, repeat days, and sunrise sound.',
    iconName: 'alarm-outline',
    iconColor: colors.primaryBlue,
    circleBg: colors.skyBlueSurface,
    badgeBg: colors.skyBlueSurface,
    badgeText: colors.primaryBlue,
  },
  {
    id: 'complete-mission',
    number: '2',
    title: 'Complete a mission',
    description: 'Solve a quick math, memory, focus, or stretch warm-up.',
    iconName: 'sunny-outline',
    iconColor: '#D98200',
    circleBg: colors.softYellow,
    badgeBg: colors.softYellow,
    badgeText: colors.warmGoldText,
  },
  {
    id: 'build-routine',
    number: '3',
    title: 'Build your routine',
    description: 'Watch your 7-day sunrise streak grow naturally.',
    iconName: 'trending-up',
    iconColor: colors.success,
    circleBg: colors.softMint,
    badgeBg: colors.softMint,
    badgeText: colors.success,
  },
];

export const MORNING_GOALS = [
  {
    id: 'stop_snooze',
    label: 'Stop hitting snooze',
    iconName: 'alarm-outline',
  },
  {
    id: 'wake_on_time',
    label: 'Wake up on time',
    iconName: 'time-outline',
  },
  {
    id: 'consistent_routine',
    label: 'Build a consistent routine',
    iconName: 'calendar-outline',
  },
  {
    id: 'start_with_purpose',
    label: 'Start mornings with purpose',
    iconName: 'sunny-outline',
  },
];

export const WEEK_DAYS = [
  { index: 0, key: 'sun', shortLabel: 'S', fullLabel: 'Sunday' },
  { index: 1, key: 'mon', shortLabel: 'M', fullLabel: 'Monday' },
  { index: 2, key: 'tue', shortLabel: 'T', fullLabel: 'Tuesday' },
  { index: 3, key: 'wed', shortLabel: 'W', fullLabel: 'Wednesday' },
  { index: 4, key: 'thu', shortLabel: 'T', fullLabel: 'Thursday' },
  { index: 5, key: 'fri', shortLabel: 'F', fullLabel: 'Friday' },
  { index: 6, key: 'sat', shortLabel: 'S', fullLabel: 'Saturday' },
];

export const PREFERRED_MISSIONS = [
  {
    id: 'brain_spark',
    title: 'Brain Spark',
    purpose: 'Quick mathematics challenge',
  },
  {
    id: 'pattern_recall',
    title: 'Pattern Recall',
    purpose: 'Memory challenge',
  },
  {
    id: 'steady_start',
    title: 'Steady Start',
    purpose: 'Focus challenge',
  },
  {
    id: 'gentle_stretch',
    title: 'Gentle Stretch',
    purpose: 'Light stretching activity',
  },
];

export const DEFAULT_WAKE_PREFERENCES = {
  goals: [],
  wakeHour: 7,
  wakeMinute: 0,
  wakePeriod: 'AM',
  repeatDays: [1, 2, 3, 4, 5],
  preferredMission: 'brain_spark',
  onboardingCompleted: false,
};

export const ALARM_PERMISSION_STATES = {
  AUTHORIZED: 'authorized',
  GRANTED: 'granted',
  NEEDS_SETUP: 'needs_setup',
  UNDETERMINED: 'undetermined',
  DENIED: 'denied',
  STANDBY: 'standby',
  ACTIVE: 'active',
};

export const ALARM_READINESS_COPY = {
  heading: 'Alarm readiness',
  subtitle: 'SunTock checks real platform permissions so your alarm rings reliably.',
  exactAlarmTitle: 'Native AlarmKit / Exact Alarm',
  exactAlarmSubtitle: 'iOS AlarmKit & Android Exact Alarm',
  notificationsTitle: 'Notifications & full-screen',
  notificationsSubtitle: 'Shows wake screen over lock screen',
  fallbackTitle: 'Permission-denied fallback',
  fallbackSubtitle: 'Reminder-only mode if denied',
  fallbackActiveSubtitle: 'Reminder-only mode active until granted',
  guidanceTitle: 'Backup alarm guidance',
  guidanceBody:
    'OS battery rules can change over time. For critical mornings, keep Do Not Disturb alarm exceptions enabled.',
};

export const DEFAULT_ALARM_READINESS = {
  exactAlarmStatus: ALARM_PERMISSION_STATES.UNDETERMINED,
  notificationsStatus: ALARM_PERMISSION_STATES.UNDETERMINED,
  fallbackModeActive: true,
  exactAlarmVerifiedAt: null,
  lastTestAlarmAt: null,
  updatedAt: null,
};

