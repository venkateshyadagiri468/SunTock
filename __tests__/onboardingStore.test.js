jest.mock('../src/database/database', () => ({
  getOnboardingPreferences: jest.fn(),
  saveOnboardingGoals: jest.fn(async (goals) => ({ goals })),
  saveWakePreferences: jest.fn(async (prefs) => ({
    ...prefs,
    onboardingCompleted: true,
    updatedAt: '2026-12-08T12:00:00.000Z',
  })),
}));

import {
  getOnboardingPreferences,
  saveOnboardingGoals,
  saveWakePreferences,
} from '../src/database/database';
import { useOnboardingStore } from '../src/stores/onboardingStore';

describe('useOnboardingStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useOnboardingStore.getState().resetStoreForTesting();
  });

  test('toggles multiple goals and clears on skip', async () => {
    const store = useOnboardingStore.getState();
    store.toggleGoal('stop_snooze');
    store.toggleGoal('wake_on_time');
    expect(useOnboardingStore.getState().selectedGoals).toEqual([
      'stop_snooze',
      'wake_on_time',
    ]);

    store.toggleGoal('stop_snooze');
    expect(useOnboardingStore.getState().selectedGoals).toEqual(['wake_on_time']);

    await store.skipPersonalization();
    expect(useOnboardingStore.getState().selectedGoals).toEqual([]);
    expect(saveOnboardingGoals).toHaveBeenCalledWith([]);
  });

  test('updates time, independent Sunday/Saturday repeat days, and single mission', async () => {
    const store = useOnboardingStore.getState();
    store.setWakeTime({ hour: 8, minute: 15, period: 'PM' });
    store.toggleRepeatDay(0); // enable Sunday
    store.toggleRepeatDay(6); // enable Saturday
    store.toggleRepeatDay(3); // disable Wednesday
    store.setPreferredMission('gentle_stretch');

    const state = useOnboardingStore.getState();
    expect(state.wakeHour).toBe(8);
    expect(state.wakeMinute).toBe(15);
    expect(state.wakePeriod).toBe('PM');
    expect(state.repeatDays).toEqual([0, 1, 2, 4, 5, 6]);
    expect(state.preferredMission).toBe('gentle_stretch');

    const result = await store.completeOnboarding();
    expect(result.ok).toBe(true);
    expect(saveWakePreferences).toHaveBeenCalledWith({
      goals: [],
      wakeHour: 8,
      wakeMinute: 15,
      wakePeriod: 'PM',
      repeatDays: [0, 1, 2, 4, 5, 6],
      preferredMission: 'gentle_stretch',
      onboardingCompleted: true,
    });
    expect(useOnboardingStore.getState().justSaved).toBe(true);
    expect(useOnboardingStore.getState().onboardingCompleted).toBe(true);
  });

  test('hydrates state from database', async () => {
    getOnboardingPreferences.mockResolvedValueOnce({
      goals: ['consistent_routine'],
      wakeHour: 6,
      wakeMinute: 45,
      wakePeriod: 'AM',
      repeatDays: [1, 3, 5],
      preferredMission: 'steady_start',
      onboardingCompleted: true,
      updatedAt: '2026-12-08T10:00:00.000Z',
    });

    await useOnboardingStore.getState().hydrateFromDatabase();
    const state = useOnboardingStore.getState();
    expect(state.hydrated).toBe(true);
    expect(state.selectedGoals).toEqual(['consistent_routine']);
    expect(state.wakeHour).toBe(6);
    expect(state.wakeMinute).toBe(45);
    expect(state.repeatDays).toEqual([1, 3, 5]);
    expect(state.preferredMission).toBe('steady_start');
    expect(state.onboardingCompleted).toBe(true);
  });
});

