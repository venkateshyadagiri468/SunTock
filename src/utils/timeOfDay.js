export function getTimeOfDayPeriod(date = new Date()) {
  const safeDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  const hour = safeDate.getHours();

  if (hour >= 5 && hour < 12) {
    return 'morning';
  }
  if (hour >= 12 && hour < 17) {
    return 'afternoon';
  }
  if (hour >= 17 && hour < 21) {
    return 'evening';
  }
  return 'night';
}

export function getEnterGreetingLabel(date = new Date()) {
  const period = getTimeOfDayPeriod(date);
  return `Enter ${period}`;
}

export default {
  getTimeOfDayPeriod,
  getEnterGreetingLabel,
};

