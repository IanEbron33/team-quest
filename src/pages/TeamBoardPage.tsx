import { toPng } from 'html-to-image';
import { Clock, Trophy } from 'lucide-react';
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

const TEAM_TABS = [
  { id: 'deadline' as const, label: 'Deadline & Pace', Icon: Clock },
  { id: 'leaderboard' as const, label: 'Leaderboard', Icon: Trophy },
];

export function TeamBoardPage() {
  const { settings, members, loading, error, isConfigured, refresh } =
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

  const tabSwitcher = (
    <div
      role="tablist"
      aria-label="Team board sections"
      className="inline-flex items-center gap-1 bg-[#E6F2FE] border-2 border-[#D5EBFF] rounded-2xl p-1 shrink-0"
    >
      {TEAM_TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={label}
            title={label}
            onClick={() => setActiveTab(id)}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
              isActive
                ? 'bg-[#1CB0F6] border-b-[3px] border-[#1899D6] text-white shadow-sm'
                : 'text-[#5A7088] hover:text-[#1899D6]'
            }`}
          >
            <Icon className="w-4 h-4" strokeWidth={2.75} />
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <BoardShell isConfigured={isConfigured} error={error}>
        <BoardHeader title={settings.title} rightAction={tabSwitcher} />

        {/* Pinned above both tabs */}
        <TeamGoalCard
          totalDone={forecast.totalDone}
          totalGoal={forecast.totalGoal}
          percent={forecast.percent}
        />

        {activeTab === 'deadline' ? (
          <div className="space-y-4">
            <DeadlineCard deadlineIso={settings.deadline} now={now} />
            <PaceForecastCard forecast={forecast} startDate={settings.start_date} />
          </div>
        ) : (
          <LeaderboardSection
            members={members}
            isConfigured={isConfigured}
            savingImage={savingImage}
            onSaveImage={() => void handleSaveImage()}
          />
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
