import { toPng } from 'html-to-image';
import { Clock, Download, RefreshCw, Trophy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BoardHeader } from '../components/BoardHeader';
import { BoardShell } from '../components/BoardShell';
import { BoardSkeleton } from '../components/BoardSkeleton';
import { DeadlineCard } from '../components/DeadlineCard';
import { LeaderboardSection } from '../components/LeaderboardSection';
import { PaceForecastCard } from '../components/PaceForecastCard';
import { TeamGoalCard } from '../components/TeamGoalCard';
import { useQuestData } from '../hooks/useQuestData';
import { computePaceForecast } from '../lib/questMath';

type TeamTab = 'deadline' | 'leaderboard';

export function TeamBoardPage() {
  const { settings, members, loading, refreshing, error, isConfigured, refresh } =
    useQuestData();
  const [now, setNow] = useState(() => new Date());
  const [activeTab, setActiveTab] = useState<TeamTab>('deadline');
  const [savingImage, setSavingImage] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (loading || !settings) {
    return (
      <BoardShell isConfigured={isConfigured} error={error}>
        {loading ? (
          <BoardSkeleton />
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

  const forecast = computePaceForecast(settings, members, now);

  const handleSaveImage = async () => {
    if (savingImage) return;
    setSavingImage(true);
    try {
      await new Promise<void>((resolve) =>
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
      );
      if (!exportRef.current) return;

      const options = {
        backgroundColor: '#f4f9ff',
        pixelRatio: 2,
        width: exportRef.current.offsetWidth,
        height: exportRef.current.offsetHeight,
      };

      let dataUrl: string;
      try {
        dataUrl = await toPng(exportRef.current, options);
      } catch {
        dataUrl = await toPng(exportRef.current, { ...options, skipFonts: true });
      }

      const link = document.createElement('a');
      link.download = `team-quest-${new Date().toISOString().slice(0, 10)}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setSavingImage(false);
    }
  };

  return (
    <>
      <BoardShell isConfigured={isConfigured} error={error}>
        <BoardHeader title={settings.title} subtitle={settings.subtitle} />

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleSaveImage()}
            disabled={savingImage}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#1CB0F6] border-b-4 border-[#1899D6] text-white text-sm font-black uppercase tracking-wider hover:brightness-105 active:translate-y-[1px] active:border-b-2 disabled:opacity-60 transition cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={2.75} />
            {savingImage ? 'SAVING IMAGE...' : 'SAVE IMAGE'}
          </button>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing}
            aria-label="Refresh progress"
            className="w-12 h-12 rounded-2xl bg-white border-2 border-[#DCEAF7] border-b-4 flex items-center justify-center text-[#5A7088] hover:bg-[#F0F7FF] active:translate-y-[1px] active:border-b-2 transition shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`w-5 h-5 ${refreshing ? 'animate-spin text-[#1CB0F6]' : ''}`}
              strokeWidth={2.5}
            />
          </button>
        </div>

        {/* Pinned above both tabs */}
        <TeamGoalCard
          totalDone={forecast.totalDone}
          totalGoal={forecast.totalGoal}
          percent={forecast.percent}
        />

        {/* 2-Tab Switcher: Deadline | Leaderboard */}
        <div
          role="tablist"
          aria-label="Team board sections"
          className="grid grid-cols-2 gap-2 bg-[#E6F2FE] border-2 border-[#D5EBFF] rounded-2xl p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'deadline'}
            onClick={() => setActiveTab('deadline')}
            className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
              activeTab === 'deadline'
                ? 'bg-[#1CB0F6] border-b-[3px] border-[#1899D6] text-white shadow-sm'
                : 'text-[#5A7088] hover:text-[#1899D6]'
            }`}
          >
            <Clock className="w-4 h-4" strokeWidth={2.75} />
            Deadline
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'leaderboard'}
            onClick={() => setActiveTab('leaderboard')}
            className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-[#1CB0F6] border-b-[3px] border-[#1899D6] text-white shadow-sm'
                : 'text-[#5A7088] hover:text-[#1899D6]'
            }`}
          >
            <Trophy className="w-4 h-4" strokeWidth={2.75} />
            Leaderboard
          </button>
        </div>

        {activeTab === 'deadline' ? (
          <div className="space-y-4">
            <DeadlineCard deadlineIso={settings.deadline} now={now} />
            <PaceForecastCard forecast={forecast} startDate={settings.start_date} />
          </div>
        ) : (
          <LeaderboardSection members={members} isConfigured={isConfigured} />
        )}
      </BoardShell>

      {/* Hidden behind z-10 BoardShell during export so node renders cleanly at (0,0) */}
      {savingImage && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
        >
          <div
            ref={exportRef}
            className="w-[440px] bg-[#F4F9FF] p-5 space-y-4"
          >
            <TeamGoalCard
              totalDone={forecast.totalDone}
              totalGoal={forecast.totalGoal}
              percent={forecast.percent}
            />
            <LeaderboardSection
              members={members}
              isConfigured={isConfigured}
              hideStatusBadge
            />
          </div>
        </div>
      )}
    </>
  );
}
