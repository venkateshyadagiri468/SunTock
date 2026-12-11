jest.mock('../src/database/database', () => ({
  getAlarms: jest.fn(),
  createAlarm: jest.fn(),
  updateAlarm: jest.fn(),
  setAlarmEnabled: jest.fn(),
  deleteAlarm: jest.fn(),
}));

import {
  createAlarm,
  deleteAlarm,
  getAlarms,
  setAlarmEnabled,
  updateAlarm,
} from '../src/database/database';
import { useAlarmsStore } from '../src/stores/alarmsStore';

describe('useAlarmsStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAlarmsStore.getState().resetAlarmsStoreForTesting();
  });

  test('hydrates alarms and handles empty list', async () => {
    getAlarms.mockResolvedValueOnce([]);
    const list = await useAlarmsStore.getState().hydrateAlarms();
    expect(list).toEqual([]);
    expect(useAlarmsStore.getState().hydrated).toBe(true);
    expect(useAlarmsStore.getState().alarms).toEqual([]);
  });

  test('creates, updates, toggles, and deletes alarms cleanly', async () => {
    const createdAlarm = {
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
    };

    createAlarm.mockResolvedValueOnce(createdAlarm);
    const addRes = await useAlarmsStore.getState().addAlarm(createdAlarm);
    expect(addRes.ok).toBe(true);
    expect(useAlarmsStore.getState().alarms).toHaveLength(1);

    const updatedAlarm = { ...createdAlarm, wakeHour: 6, wakeMinute: 30 };
    updateAlarm.mockResolvedValueOnce(updatedAlarm);
    const updateRes = await useAlarmsStore.getState().updateAlarm(1, updatedAlarm);
    expect(updateRes.ok).toBe(true);
    expect(useAlarmsStore.getState().getAlarmById(1).wakeHour).toBe(6);

    setAlarmEnabled.mockResolvedValueOnce({ ...updatedAlarm, enabled: false });
    const toggleRes = await useAlarmsStore.getState().toggleAlarmEnabled(1, false);
    expect(toggleRes.ok).toBe(true);
    expect(useAlarmsStore.getState().getAlarmById(1).enabled).toBe(false);

    deleteAlarm.mockResolvedValueOnce({ deleted: true, id: 1 });
    const deleteRes = await useAlarmsStore.getState().removeAlarm(1);
    expect(deleteRes.ok).toBe(true);
    expect(useAlarmsStore.getState().alarms).toEqual([]);
  });
});

