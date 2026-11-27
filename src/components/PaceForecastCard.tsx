import { Calendar, CheckCircle2, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { formatRate, formatShortDate } from '../lib/questMath';
import type { PaceForecast, PaceStatus } from '../types';

interface PaceForecastCardProps {
  forecast: PaceForecast;
  startDate: string;
  isAdmin?: boolean;
  onSaveStartDate?: (nextDate: string) => Promise<void>;
}

const STATUS_THEMES: Record<
  PaceStatus,
  {
    badge: string;
    callout: string;
    headline: string;
    subline: string;
    centerCell: string;
    centerLabel: string;
    centerValue: string;
    centerSub: string;
  }
> = {
  ON_TRACK: {
    badge: 'bg-[#1CB0F6] text-white',
    callout: 'bg-[#EBF6FF] border-[#C7E4FE]',
    headline: 'text-[#124B78]',
    subline: 'text-[#1899D6]',
    centerCell: 'bg-[#F2F8FF]',
    centerLabel: 'text-[#1899D6]',
    centerValue: 'text-[#1899D6]',
    centerSub: 'text-[#146B9C]',
  },
  COMPLETED: {
    badge: 'bg-[#1CB0F6] text-white',
    callout: 'bg-[#EBF6FF] border-[#C7E4FE]',
    headline: 'text-[#124B78]',
    subline: 'text-[#1899D6]',
    centerCell: 'bg-[#F2F8FF]',
    centerLabel: 'text-[#1899D6]',
    centerValue: 'text-[#1899D6]',
    centerSub: 'text-[#146B9C]',
  },
  BEHIND: {
    badge: 'bg-[#FF9600] text-white',
    callout: 'bg-[#FFF7ED] border-[#FED7AA]',
    headline: 'text-[#9A3412]',
    subline: 'text-[#EA580C]',
    centerCell: 'bg-[#FFF7ED]',
    centerLabel: 'text-[#EA580C]',
    centerValue: 'text-[#EA580C]',
    centerSub: 'text-[#9A3412]',
  },
  EXPIRED: {
    badge: 'bg-[#FF4B4B] text-white',
    callout: 'bg-[#FFF1F2] border-[#FECDD3]',
    headline: 'text-[#9F1239]',
    subline: 'text-[#E11D48]',
    centerCell: 'bg-[#FFF1F2]',
    centerLabel: 'text-[#E11D48]',
    centerValue: 'text-[#E11D48]',
    centerSub: 'text-[#9F1239]',
  },
  NO_DATA: {
    badge: 'bg-[#EBF6FF] text-[#1899D6]',
    callout: 'bg-[#F4F9FF] border-[#DCEAF7]',
    headline: 'text-[#1D2733]',
    subline: 'text-[#5A7088]',
    centerCell: 'bg-[#F2F8FF]',
    centerLabel: 'text-[#1899D6]',
    centerValue: 'text-[#1899D6]',
    centerSub: 'text-[#5A7088]',
  },
};

export function PaceForecastCard({
  forecast,
  startDate,
  isAdmin = false,
  onSaveStartDate,
}: PaceForecastCardProps) {
  const [editingStart, setEditingStart] = useState(false);
  const [draftDate, setDraftDate] = useState(startDate);
  const [saving, setSaving] = useState(false);

  const theme = STATUS_THEMES[forecast.status];

  const openEditor = () => {
    setDraftDate(startDate);
    setEditingStart(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDate || !onSaveStartDate) return;
    setSaving(true);
    try {
      await onSaveStartDate(draftDate);
      setEditingStart(false);
    } finally {
      setSaving(false);
    }
  };

  const estFinishMain =
    forecast.status === 'COMPLETED'
      ? 'Done!'
      : forecast.projectedFinishDate
        ? formatShortDate(forecast.projectedFinishDate)
        : '—';

  const estFinishSub =
    forecast.status === 'COMPLETED'
      ? '100% finished'
      : forecast.estDaysToFinish !== null && forecast.daysDelta !== null
        ? forecast.daysDelta >= 0
          ? `~${forecast.estDaysToFinish.toFixed(1)}d (${forecast.daysDelta.toFixed(1)}d early)`
          : `~${forecast.estDaysToFinish.toFixed(1)}d (${Math.abs(forecast.daysDelta).toFixed(1)}d late)`
        : forecast.estDaysToFinish !== null
          ? `~${forecast.estDaysToFinish.toFixed(1)} days`
          : 'Log 1st study';

  const needPerDayMain =
    forecast.needPerDay !== null ? formatRate(forecast.needPerDay) : '—';

  return (
    <section className="bg-white rounded-[22px] border-2 border-[#E2EFFA] shadow-[0_4px_0_#E2EFFA] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7B8FA6]">
          PACE &amp; FORECAST
        </p>
        <span
          className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${theme.badge}`}
        >
          {forecast.badgeText}
        </span>
      </div>

      <div className={`border rounded-2xl p-4 mb-3.5 ${theme.callout}`}>
        <p className={`text-[15px] font-extrabold leading-snug ${theme.headline}`}>
          {forecast.headline}
        </p>
        <p className={`mt-1.5 text-[13px] font-bold leading-snug ${theme.subline}`}>
          {forecast.subline}
        </p>
      </div>

      <div className="grid grid-cols-3 border border-[#DCEAF7] rounded-2xl overflow-hidden text-center">
        <div className="py-3 px-1.5 bg-white border-r border-[#DCEAF7]">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#7B8FA6]">
            CURRENT PACE
          </p>
          <p className="mt-1 text-[20px] font-black text-[#1D2733] leading-none tabular-nums">
            {formatRate(forecast.avgPerDay)}
          </p>
          <p className="mt-0.5 text-[11px] font-extrabold text-[#5A7088]">
            sources/day
          </p>
          <p className="mt-0.5 text-[10px] font-bold text-[#7B8FA6]">
            Day {forecast.daysElapsed} • {forecast.totalDone} done
          </p>
        </div>

        <div className={`py-3 px-1.5 border-r border-[#DCEAF7] ${theme.centerCell}`}>
          <p className={`text-[10px] font-extrabold uppercase tracking-wider ${theme.centerLabel}`}>
            EST. FINISH
          </p>
          <p className={`mt-1 text-[20px] font-black leading-none tabular-nums ${theme.centerValue}`}>
            {estFinishMain}
          </p>
          <p className={`mt-1 text-[11px] font-extrabold ${theme.centerSub}`}>
            {estFinishSub}
          </p>
        </div>

        <div className="py-3 px-1.5 bg-white">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#7B8FA6]">
            NEEDED PACE
          </p>
          <p className="mt-1 text-[20px] font-black text-[#1D2733] leading-none tabular-nums">
            {needPerDayMain}
          </p>
          {forecast.needPerDay !== null && (
            <p className="mt-0.5 text-[11px] font-extrabold text-[#5A7088]">
              sources/day
            </p>
          )}
          <p className="mt-0.5 text-[10px] font-bold text-[#7B8FA6]">
            {forecast.remaining} sources left
          </p>
        </div>
      </div>

      {forecast.paceGap !== null &&
        (forecast.status === 'BEHIND' || forecast.status === 'ON_TRACK') && (
          <div
            className={`mt-3 px-3.5 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs font-extrabold ${
              forecast.status === 'BEHIND'
                ? 'bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]'
                : 'bg-[#EBF6FF] text-[#1899D6] border border-[#C7E4FE]'
            }`}
          >
            {forecast.status === 'BEHIND' ? (
              <>
                <TrendingUp className="w-3.5 h-3.5 shrink-0" strokeWidth={2.75} />
                <span>
                  Team needs +{formatRate(Math.abs(forecast.paceGap))} more sources/day to catch
                  up
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2.75} />
                <span>
                  +{formatRate(forecast.paceGap)} sources/day cushion ahead of minimum pace
                </span>
              </>
            )}
          </div>
        )}

      <div className="mt-3.5 pt-3 border-t border-[#EDF4FC]">
        {editingStart ? (
          <form onSubmit={handleSave} className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              required
              value={draftDate}
              onChange={(e) => setDraftDate(e.target.value)}
              className="flex-1 min-w-[140px] rounded-xl bg-[#F4F9FF] border-2 border-[#C7E4FE] px-3 py-1.5 text-xs font-bold text-[#1D2733] focus:outline-none focus:border-[#1CB0F6]"
            />
            <button
              type="button"
              onClick={() => setEditingStart(false)}
              className="px-3 py-1.5 rounded-xl bg-white border-2 border-[#DCEAF7] text-xs font-extrabold text-[#64748B] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-3.5 py-1.5 rounded-xl bg-[#1CB0F6] border-b-[3px] border-[#1899D6] text-xs font-extrabold text-white cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </form>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7B8FA6]">
              <Calendar className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>{forecast.startLabel}</span>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={openEditor}
                className="px-3 py-1.5 rounded-xl bg-[#F4F9FF] border border-[#DCEAF7] text-xs font-extrabold text-[#1899D6] hover:bg-[#EBF6FF] transition cursor-pointer"
              >
                Change Start
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
