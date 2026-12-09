import {
  addDays,
  getDay,
  isAfter,
  setHours,
  setMinutes,
  startOfDay,
} from "date-fns";

import { parseTime } from "@/lib/format";
import type { ChangeRequest } from "@/types/jadwal";

function withTime(day: Date, time: string) {
  const { hours, minutes } = parseTime(time);
  return setMinutes(setHours(startOfDay(day), hours), minutes);
}

export function nextSessionStart(
  weekday: number,
  startTime: string,
  now = new Date(),
) {
  const offset = (weekday - getDay(now) + 7) % 7;
  const candidate = withTime(addDays(now, offset), startTime);
  return isAfter(candidate, now) ? candidate : addDays(candidate, 7);
}

export const OPEN_STATUSES: ChangeRequest["status"][] = [
  "ditinjau_pengelola",
  "konfirmasi_tutor",
  "konfirmasi_wali",
];
