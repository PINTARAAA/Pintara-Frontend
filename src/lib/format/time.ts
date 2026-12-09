export function parseTime(time: string) {
  const [h, m] = time.split(/[.:]/).map(Number);
  return { hours: h, minutes: m };
}

export function addMinutesToTime(time: string, minutes: number) {
  const { hours, minutes: m } = parseTime(time);
  const total = hours * 60 + m + minutes;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 60) % 24)}.${pad(total % 60)}`;
}

export const formatTimeSlot = (startTime: string, durationMinutes: number) =>
  `${startTime}–${addMinutesToTime(startTime, durationMinutes)}`;
