export interface QuestSettings {
  id: number;
  title: string;
  subtitle: string;
  deadline: string; // ISO 8601 timestamptz
  start_date: string; // YYYY-MM-DD
  updated_at?: string;
}

export interface TeamMember {
  id: number;
  name: string;
  current_count: number;
  target_count: number;
  sort_order: number;
  updated_at?: string;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isExpired: boolean;
}

export type PaceStatus = 'ON_TRACK' | 'BEHIND' | 'COMPLETED' | 'EXPIRED' | 'NO_DATA';

export interface PaceForecast {
  totalDone: number;
  totalGoal: number;
  percent: number;
  remaining: number;
  daysElapsed: number;
  avgPerDay: number;
  needPerDay: number | null;
  paceGap: number | null; // positive = ahead of needed pace, negative = extra needed/day
  estDaysToFinish: number | null;
  projectedFinishDate: Date | null;
  daysDelta: number | null; // positive = ahead of schedule, negative = behind
  status: PaceStatus;
  badgeText: string;
  headline: string;
  subline: string;
  startLabel: string;
}
