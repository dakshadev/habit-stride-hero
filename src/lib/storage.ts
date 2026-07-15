import { useEffect, useState, useCallback } from "react";
import { DEFAULT_SCHEDULE, type WorkoutType, ymd } from "./plan";

const SCHEDULE_KEY = "shred.schedule.v1";
const LOGS_KEY = "shred.logs.v1";

export interface DayLog {
  date: string; // yyyy-mm-dd
  workout: WorkoutType; // what was planned/done that day
  done: boolean; // did you go to gym
  notes?: string;
}

export type Schedule = Record<number, WorkoutType>;
export type Logs = Record<string, DayLog>;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useSchedule() {
  const [schedule, setSchedule] = useState<Schedule>(DEFAULT_SCHEDULE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(SCHEDULE_KEY);
    setSchedule(safeParse<Schedule>(raw, DEFAULT_SCHEDULE));
    setHydrated(true);
  }, []);

  const update = useCallback((dow: number, workout: WorkoutType) => {
    setSchedule((prev) => {
      const next = { ...prev, [dow]: workout };
      localStorage.setItem(SCHEDULE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(DEFAULT_SCHEDULE));
    setSchedule(DEFAULT_SCHEDULE);
  }, []);

  return { schedule, hydrated, update, reset };
}

export function useLogs() {
  const [logs, setLogs] = useState<Logs>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(LOGS_KEY);
    setLogs(safeParse<Logs>(raw, {}));
    setHydrated(true);
  }, []);

  const setLog = useCallback((date: string, patch: Partial<DayLog> & { workout: WorkoutType }) => {
    setLogs((prev) => {
      const existing = prev[date];
      const merged: DayLog = {
        date,
        workout: patch.workout,
        done: patch.done ?? existing?.done ?? false,
        notes: patch.notes ?? existing?.notes,
      };
      const next = { ...prev, [date]: merged };
      localStorage.setItem(LOGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { logs, hydrated, setLog };
}

export function computeStreak(logs: Logs, schedule: Schedule, today: Date): number {
  // Count consecutive days going back from today where either it was a Rest day
  // in the schedule or the workout was marked done.
  let streak = 0;
  const cursor = new Date(today);
  for (let i = 0; i < 400; i++) {
    const key = ymd(cursor);
    const log = logs[key];
    const planned = log?.workout ?? schedule[cursor.getDay()];
    if (planned === "Rest") {
      streak++;
    } else if (log?.done) {
      streak++;
    } else {
      // Today itself doesn't break the streak if not yet marked
      if (i === 0) {
        cursor.setDate(cursor.getDate() - 1);
        continue;
      }
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeConsistency(
  logs: Logs,
  schedule: Schedule,
  windowDays: number,
  today: Date,
): { hit: number; total: number; pct: number } {
  let hit = 0;
  let total = 0;
  const cursor = new Date(today);
  for (let i = 0; i < windowDays; i++) {
    const key = ymd(cursor);
    const log = logs[key];
    const planned = log?.workout ?? schedule[cursor.getDay()];
    if (planned !== "Rest") {
      total++;
      if (log?.done) hit++;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  const pct = total === 0 ? 0 : Math.round((hit / total) * 100);
  return { hit, total, pct };
}
