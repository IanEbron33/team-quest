import type {
  CountdownParts,
  PaceForecast,
  QuestSettings,
  TeamMember,
} from '../types';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function getCountdownParts(deadlineIso: string, now: Date): CountdownParts {
  const targetMs = new Date(deadlineIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, isExpired: true };
  }

  const diff = targetMs - now.getTime();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, isExpired: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, totalMs: diff, isExpired: false };
}

export function formatDeadline(deadlineIso: string): string {
  const date = new Date(deadlineIso);
  if (Number.isNaN(date.getTime())) return 'No deadline set';

  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return `${datePart} • ${timePart}`;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate());
  }
  return new Date(year, month - 1, day);
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatStartLabel(startDateStr: string, now: Date): string {
  const start = parseLocalDate(startDateStr);
  const today = startOfLocalDay(now);
  const diffDays = Math.round((today.getTime() - start.getTime()) / MS_PER_DAY);

  if (diffDays === 0) return 'Started Today';
  if (diffDays === 1) return 'Started Yesterday';
  if (diffDays < 0) return `Starts ${formatShortDate(start)}`;
  return `Started ${formatShortDate(start)}`;
}

export function toLocalDateTimeInput(isoStr: string): string {
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function fromLocalDateTimeInput(localValue: string): string {
  const date = new Date(localValue);
  return date.toISOString();
}

export function formatRate(value: number): string {
  if (Number.isInteger(value)) return String(value);
  const fixed = value.toFixed(1);
  return fixed.endsWith('.0') ? fixed.slice(0, -2) : fixed;
}

export function sortLeaderboard(members: TeamMember[]): TeamMember[] {
  return [...members].sort((a, b) => {
    if (b.current_count !== a.current_count) {
      return b.current_count - a.current_count;
    }
    return a.sort_order - b.sort_order;
  });
}

export function computePaceForecast(
  settings: QuestSettings,
  members: TeamMember[],
  now: Date
): PaceForecast {
  const totalDone = members.reduce((sum, m) => sum + m.current_count, 0);
  const totalGoal = members.reduce((sum, m) => sum + m.target_count, 0);
  const remaining = Math.max(0, totalGoal - totalDone);
  const percent = totalGoal > 0 ? Math.min(100, Math.round((totalDone / totalGoal) * 100)) : 0;

  const start = parseLocalDate(settings.start_date);
  const today = startOfLocalDay(now);
  const calendarDaysDiff = Math.round((today.getTime() - start.getTime()) / MS_PER_DAY);
  const daysElapsed = Math.max(1, calendarDaysDiff + 1);
  const avgPerDay = totalDone / daysElapsed;

  const deadlineDate = new Date(settings.deadline);
  const deadlineMs = deadlineDate.getTime();
  const msUntilDeadline = Number.isNaN(deadlineMs) ? 0 : Math.max(0, deadlineMs - now.getTime());
  const daysUntilDeadline = msUntilDeadline / MS_PER_DAY;
  const deadlineShort = Number.isNaN(deadlineMs) ? 'the deadline' : formatShortDate(deadlineDate);

  const needPerDay =
    remaining === 0
      ? 0
      : daysUntilDeadline > 0
        ? remaining / daysUntilDeadline
        : null;

  const paceGap = needPerDay !== null ? avgPerDay - needPerDay : null;
  const startLabel = formatStartLabel(settings.start_date, now);

  if (remaining === 0 && totalGoal > 0) {
    return {
      totalDone,
      totalGoal,
      percent,
      remaining: 0,
      daysElapsed,
      avgPerDay,
      needPerDay: 0,
      paceGap: avgPerDay,
      estDaysToFinish: 0,
      projectedFinishDate: now,
      daysDelta: daysUntilDeadline,
      status: 'COMPLETED',
      badgeText: 'GOAL REACHED',
      headline: `Goal completed! Team finished all ${totalGoal} sources.`,
      subline: `Completed across ${daysElapsed} ${daysElapsed === 1 ? 'day' : 'days'}.`,
      startLabel,
    };
  }

  if (daysUntilDeadline <= 0) {
    return {
      totalDone,
      totalGoal,
      percent,
      remaining,
      daysElapsed,
      avgPerDay,
      needPerDay: null,
      paceGap: null,
      estDaysToFinish: avgPerDay > 0 ? remaining / avgPerDay : null,
      projectedFinishDate:
        avgPerDay > 0 ? new Date(now.getTime() + (remaining / avgPerDay) * MS_PER_DAY) : null,
      daysDelta: null,
      status: 'EXPIRED',
      badgeText: 'DEADLINE PASSED',
      headline: `Deadline reached with ${remaining} sources still left.`,
      subline: 'Update the deadline in /admin if you want to extend the quest.',
      startLabel,
    };
  }

  if (avgPerDay <= 0) {
    return {
      totalDone,
      totalGoal,
      percent,
      remaining,
      daysElapsed,
      avgPerDay: 0,
      needPerDay,
      paceGap,
      estDaysToFinish: null,
      projectedFinishDate: null,
      daysDelta: null,
      status: 'NO_DATA',
      badgeText: 'NO PACE YET',
      headline: 'No sources logged yet — pace forecast starts after your first update.',
      subline: `Team needs ${formatRate(needPerDay ?? remaining)} sources/day to finish by ${deadlineShort}.`,
      startLabel,
    };
  }

  const estDaysToFinish = remaining / avgPerDay;
  const projectedFinishDate = new Date(now.getTime() + estDaysToFinish * MS_PER_DAY);
  const daysDelta = daysUntilDeadline - estDaysToFinish;
  const finishStr = formatShortDate(projectedFinishDate);

  if (daysDelta >= 0) {
    return {
      totalDone,
      totalGoal,
      percent,
      remaining,
      daysElapsed,
      avgPerDay,
      needPerDay,
      paceGap,
      estDaysToFinish,
      projectedFinishDate,
      daysDelta,
      status: 'ON_TRACK',
      badgeText: 'ON TRACK',
      headline: `On track to finish by ${finishStr} (~${daysDelta.toFixed(1)}d ahead of ${deadlineShort}).`,
      subline: `At ${formatRate(avgPerDay)} sources/day, you’ll finish the remaining ${remaining} sources in ~${estDaysToFinish.toFixed(1)} days.`,
      startLabel,
    };
  }

  return {
    totalDone,
    totalGoal,
    percent,
    remaining,
    daysElapsed,
    avgPerDay,
    needPerDay,
    paceGap,
    estDaysToFinish,
    projectedFinishDate,
    daysDelta,
    status: 'BEHIND',
    badgeText: 'OUR TEAM PACE IS BEHIND',
    headline: `Need ${formatRate(needPerDay ?? 0)} sources a day to reach ${deadlineShort} deadline.`,
    subline: `At ${formatRate(avgPerDay)} sources a day right now, project will be finish in ${finishStr} (~${Math.abs(daysDelta).toFixed(1)}d late).`,
    startLabel,
  };
}
