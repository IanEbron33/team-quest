import { Check, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BoardHeader } from '../components/BoardHeader';
import { BoardShell } from '../components/BoardShell';
import { BoardSkeleton } from '../components/BoardSkeleton';
import { DeadlineCard } from '../components/DeadlineCard';
import { LeaderboardSection } from '../components/LeaderboardSection';
import { PaceForecastCard } from '../components/PaceForecastCard';
import { TeamGoalCard } from '../components/TeamGoalCard';
import { useQuestData } from '../hooks/useQuestData';
import { computePaceForecast, sortLeaderboard } from '../lib/questMath';
import type { TeamMember } from '../types';

interface DraftState {
  counts: Record<number, number>;
  frozenOrderIds: number[] | null;
}

const EMPTY_DRAFT: DraftState = { counts: {}, frozenOrderIds: null };

export function AdminBoardPage() {
  const {
    settings,
    members,
    loading,
    error,
    isConfigured,
    refresh,
    saveMembersWithPositions,
    updateDeadline,
    updateStartDate,
  } = useQuestData();

  const [now, setNow] = useState(() => new Date());
  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const savedCountMap = useMemo(
    () =>
      Object.fromEntries(members.map((m) => [m.id, m.current_count])) as Record<
        number,
        number
      >,
    [members]
  );

  const orderedBaseMembers = useMemo(() => {
    if (!draft.frozenOrderIds) return sortLeaderboard(members);
    const byId = new Map(members.map((m) => [m.id, m]));
    const ordered = draft.frozenOrderIds
      .map((id) => byId.get(id))
      .filter((m): m is TeamMember => Boolean(m));
    return ordered.length === members.length ? ordered : sortLeaderboard(members);
  }, [members, draft.frozenOrderIds]);

  const draftMembers = useMemo(
    () =>
      orderedBaseMembers.map((m) => ({
        ...m,
        current_count:
          draft.counts[m.id] !== undefined ? draft.counts[m.id] : m.current_count,
      })),
    [orderedBaseMembers, draft.counts]
  );

  const changedMembersCount = useMemo(
    () =>
      draftMembers.filter((m) => m.current_count !== savedCountMap[m.id]).length,
    [draftMembers, savedCountMap]
  );

  if (loading || !settings) {
    return (
      <BoardShell isConfigured={isConfigured} error={error}>
        {loading ? (
          <BoardSkeleton isAdmin />
        ) : (
          <div className="bg-white rounded-[22px] border-2 border-[#E2EFFA] p-6 text-center space-y-3">
            <p className="text-sm font-bold text-[#5A7088]">
              Could not load quest data from Supabase.
            </p>
            <button
              type="button"
              onClick={() => void refresh()}
              className="px-4 py-2 rounded-xl bg-[#1CB0F6] border-b-4 border-[#1899D6] text-xs font-black uppercase text-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}
      </BoardShell>
    );
  }

  const hasChanges = changedMembersCount > 0;
  const forecast = computePaceForecast(settings, draftMembers, now);

  const handleChangeDraftCount = (memberId: number, nextCount: number) => {
    const clamped = Math.max(0, Math.round(nextCount));
    setSavedBanner(false);

    setDraft((prev) => {
      const counts = { ...prev.counts };
      if (clamped === savedCountMap[memberId]) {
        delete counts[memberId];
      } else {
        counts[memberId] = clamped;
      }

      if (Object.keys(counts).length === 0) {
        return EMPTY_DRAFT;
      }

      return {
        counts,
        frozenOrderIds:
          prev.frozenOrderIds ?? sortLeaderboard(members).map((m) => m.id),
      };
    });
  };

  const handleDiscard = () => {
    setDraft(EMPTY_DRAFT);
    setSavedBanner(false);
  };

  const handleConfirmSave = async () => {
    if (!hasChanges || saving) return;
    setSaving(true);
    try {
      const ok = await saveMembersWithPositions(draftMembers);
      if (ok) {
        setDraft(EMPTY_DRAFT);
        setSavedBanner(true);
        window.setTimeout(() => setSavedBanner(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <BoardShell isConfigured={isConfigured} error={error}>
      <BoardHeader title={settings.title} subtitle={settings.subtitle} isAdmin />

      <DeadlineCard
        deadlineIso={settings.deadline}
        now={now}
        isAdmin
        onSaveDeadline={updateDeadline}
      />

      <TeamGoalCard
        totalDone={forecast.totalDone}
        totalGoal={forecast.totalGoal}
        percent={forecast.percent}
      />

      <PaceForecastCard
        forecast={forecast}
        startDate={settings.start_date}
        isAdmin
        onSaveStartDate={updateStartDate}
      />

      <LeaderboardSection
        members={draftMembers}
        savedCounts={savedCountMap}
        isAdmin
        isConfigured={isConfigured}
        onChangeDraftCount={handleChangeDraftCount}
      />

      {savedBanner && !hasChanges && (
        <div className="rounded-2xl bg-[#EBF6FF] border-2 border-[#BAE6FD] px-4 py-3 flex items-center justify-center gap-2 text-xs font-extrabold text-[#1899D6]">
          <Check className="w-4 h-4" strokeWidth={2.75} />
          Progress saved &amp; team positions updated!
        </div>
      )}

      <div className="sticky bottom-3 z-30 pt-1">
        <div className="bg-white/95 backdrop-blur-sm rounded-[22px] border-2 border-[#D7EBFF] shadow-[0_6px_20px_rgba(24,153,214,0.14)] p-3 flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDiscard}
            disabled={!hasChanges || saving}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-white border-2 border-[#DCEAF7] border-b-4 text-xs font-extrabold uppercase tracking-wide text-[#5A7088] hover:bg-slate-50 active:translate-y-[1px] active:border-b-2 disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.75} />
            Reset
          </button>

          <button
            type="button"
            onClick={() => void handleConfirmSave()}
            disabled={!hasChanges || saving}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#1CB0F6] border-b-4 border-[#1899D6] text-xs sm:text-sm font-black uppercase tracking-wider text-white hover:brightness-105 active:translate-y-[1px] active:border-b-2 disabled:opacity-45 transition cursor-pointer"
          >
            <Check className="w-4 h-4" strokeWidth={2.75} />
            {saving
              ? 'Saving...'
              : hasChanges
                ? `Save Changes (${changedMembersCount})`
                : 'Save Changes'}
          </button>
        </div>
      </div>

      <footer className="pt-1 pb-4 text-center text-xs font-bold text-[#8A9DB2]">
        {isConfigured
          ? 'Positions update and sync to Supabase when you click Save.'
          : 'Preview mode — changes stay local until Supabase is connected.'}
      </footer>
    </BoardShell>
  );
}
