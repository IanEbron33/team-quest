import { CircleAlert, Crown, ImageDown } from 'lucide-react';
import { sortLeaderboard } from '../lib/questMath';
import type { TeamMember } from '../types';
import { type BarVariant, DuoProgressBar } from './DuoProgressBar';

const STEP_BUTTONS = [-10, -5, -1, 1, 5, 10] as const;
const FIFTH_PLACE_ALERT_GAP = 5;

type BadgeIconType = 'crown' | 'alert' | 'none';

interface RankTheme {
  card: string;
  badge: string;
  badgeIcon: BadgeIconType;
  iconColor: string;
  countText: string;
  percentText: string;
  barVariant: BarVariant;
}

const RANK_THEMES: Record<number, RankTheme> = {
  1: {
    card: 'border-[#F59E0B] bg-white shadow-[0_4px_0_#FDE68A]',
    badge: 'bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309]',
    badgeIcon: 'crown',
    iconColor: 'text-[#B45309] fill-[#F59E0B]',
    countText: 'text-[#B45309]',
    percentText: 'text-[#D97706]',
    barVariant: 'gold',
  },
  2: {
    card: 'border-[#94A3B8] bg-white shadow-[0_4px_0_#CBD5E1]',
    badge: 'bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155]',
    badgeIcon: 'crown',
    iconColor: 'text-[#475569] fill-[#94A3B8]',
    countText: 'text-[#475569]',
    percentText: 'text-[#475569]',
    barVariant: 'silver',
  },
  3: {
    card: 'border-[#CD7F32] bg-white shadow-[0_4px_0_#FDBA74]',
    badge: 'bg-[#FFEDD5] border border-[#FDBA74] text-[#9A3412]',
    badgeIcon: 'crown',
    iconColor: 'text-[#9A3412] fill-[#CD7F32]',
    countText: 'text-[#9A3412]',
    percentText: 'text-[#C26D27]',
    barVariant: 'bronze',
  },
  4: {
    card: 'border-[#BAE6FD] bg-white shadow-[0_4px_0_#E2EFFA]',
    badge: 'bg-[#EBF6FF] border border-[#BAE6FD] text-[#1899D6]',
    badgeIcon: 'none',
    iconColor: '',
    countText: 'text-[#1D2733]',
    percentText: 'text-[#1899D6]',
    barVariant: 'blue',
  },
  5: {
    card: 'border-[#F87171] bg-white shadow-[0_4px_0_#FECACA]',
    badge: 'bg-[#FFE4E6] border border-[#FECACA] text-[#DC2626]',
    badgeIcon: 'alert',
    iconColor: 'text-[#DC2626]',
    countText: 'text-[#DC2626]',
    percentText: 'text-[#DC2626]',
    barVariant: 'red',
  },
};

function getRankTheme(rank: number, orderedMembers: TeamMember[]): RankTheme {
  if (rank === 5) {
    const fourth = orderedMembers[3];
    const fifth = orderedMembers[4];
    const gap = fourth && fifth ? fourth.current_count - fifth.current_count : 0;
    // Only flag #5 in red when trailing #4 by 5+ so ties and small 1–4 gaps stay blue.
    return gap >= FIFTH_PLACE_ALERT_GAP ? RANK_THEMES[5] : RANK_THEMES[4];
  }
  return RANK_THEMES[rank] ?? RANK_THEMES[4];
}

function RankBadgeIcon({ type, colorClass, sizeClass }: { type: BadgeIconType; colorClass: string; sizeClass: string }) {
  if (type === 'crown') {
    return <Crown className={`${sizeClass} ${colorClass}`} strokeWidth={2.5} />;
  }
  if (type === 'alert') {
    return <CircleAlert className={`${sizeClass} ${colorClass}`} strokeWidth={2.75} />;
  }
  return null;
}

interface LeaderboardSectionProps {
  members: TeamMember[];
  savedCounts?: Record<number, number>;
  isAdmin?: boolean;
  isConfigured: boolean;
  hideStatusBadge?: boolean;
  savingImage?: boolean;
  onSaveImage?: () => void;
  onChangeDraftCount?: (memberId: number, nextCount: number) => void;
}

export function LeaderboardSection({
  members,
  savedCounts,
  isAdmin = false,
  isConfigured,
  hideStatusBadge = false,
  savingImage = false,
  onSaveImage,
  onChangeDraftCount,
}: LeaderboardSectionProps) {
  const memberPercent = (m: TeamMember) =>
    m.target_count > 0 ? Math.min(100, Math.round((m.current_count / m.target_count) * 100)) : 0;

  if (isAdmin) {
    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="text-[12px] font-black uppercase tracking-[0.12em] text-[#5B7088]">
            LEADERBOARD
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#EBF6FF] text-[#1899D6] text-xs font-extrabold">
            Adjust &amp; confirm Save
          </span>
        </div>

        <div className="space-y-3">
          {members.map((member, index) => {
            const rank = index + 1;
            const theme = getRankTheme(rank, members);
            const pct = memberPercent(member);
            const savedCount = savedCounts?.[member.id] ?? member.current_count;
            const delta = member.current_count - savedCount;
            const isDirty = delta !== 0;

            return (
              <div
                key={member.id}
                className={`rounded-[22px] border-2 p-4 transition ${
                  isDirty
                    ? 'border-[#1CB0F6] bg-[#F6FBFF] shadow-[0_4px_0_#BAE6FD]'
                    : theme.card
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black shrink-0 ${theme.badge}`}
                    >
                      <RankBadgeIcon
                        type={theme.badgeIcon}
                        colorClass={theme.iconColor}
                        sizeClass="w-3.5 h-3.5"
                      />
                      #{rank}
                    </span>

                    <h3 className="text-[18px] font-black text-[#1D2733] truncate">
                      {member.name}
                    </h3>

                    {isDirty && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-black shrink-0 ${
                          delta > 0
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#FFE4E6] text-[#BE123C]'
                        }`}
                      >
                        {delta > 0 ? `+${delta}` : delta}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        aria-label={`${member.name} count`}
                        value={member.current_count}
                        onChange={(e) => {
                          const parsed = parseInt(e.target.value, 10);
                          onChangeDraftCount?.(
                            member.id,
                            Number.isNaN(parsed) ? 0 : Math.max(0, parsed)
                          );
                        }}
                        className={`w-14 text-center rounded-xl bg-white border-2 border-[#C7E4FE] py-1 text-sm font-black focus:outline-none focus:border-[#1CB0F6] tabular-nums ${theme.countText}`}
                      />
                      <span className="text-sm font-bold text-[#7B8FA6] tabular-nums">
                        / {member.target_count}
                      </span>
                    </div>

                    <span className={`text-xs font-black w-9 text-right tabular-nums ${theme.percentText}`}>
                      {pct}%
                    </span>
                  </div>
                </div>

                <DuoProgressBar percent={pct} size="sm" variant={theme.barVariant} />

                <div className="mt-3 grid grid-cols-6 gap-1.5">
                  {STEP_BUTTONS.map((step) => {
                    const isAdd = step > 0;
                    return (
                      <button
                        key={step}
                        type="button"
                        disabled={!isAdd && member.current_count <= 0}
                        onClick={() =>
                          onChangeDraftCount?.(
                            member.id,
                            Math.max(0, member.current_count + step)
                          )
                        }
                        className={`py-2 rounded-xl text-xs font-black border-b-[3px] active:translate-y-[1px] active:border-b-[1px] transition cursor-pointer disabled:opacity-40 ${
                          isAdd
                            ? 'bg-[#1CB0F6] border-[#1899D6] text-white hover:brightness-105'
                            : 'bg-white border-2 border-[#DCEAF7] border-b-[3px] text-[#5A7088] hover:bg-slate-50'
                        }`}
                      >
                        {isAdd ? `+${step}` : step}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  const sorted = sortLeaderboard(members);
  const leader = sorted[0];
  const runnersUp = sorted.slice(1);
  const leaderTheme = getRankTheme(1, sorted);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h2 className="text-[12px] font-black uppercase tracking-[0.12em] text-[#5B7088]">
          LEADERBOARD
        </h2>
        {!hideStatusBadge && (
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#EBF6FF] text-[#1899D6] text-xs font-extrabold">
              {isConfigured ? 'Live Sync' : 'Preview Mode'}
            </span>
            {onSaveImage && (
              <button
                type="button"
                onClick={onSaveImage}
                disabled={savingImage}
                aria-label={savingImage ? 'Saving image' : 'Save leaderboard image'}
                title="Save image"
                className="w-8 h-8 rounded-xl bg-[#1CB0F6] border-b-[3px] border-[#1899D6] flex items-center justify-center text-white hover:brightness-105 active:translate-y-[1px] active:border-b-[1px] disabled:opacity-60 transition cursor-pointer shrink-0"
              >
                <ImageDown
                  className={`w-4 h-4 ${savingImage ? 'animate-pulse' : ''}`}
                  strokeWidth={2.5}
                />
              </button>
            )}
          </div>
        )}
      </div>

      {leader && (
        <div className={`rounded-[22px] border-2 p-4 sm:p-5 ${leaderTheme.card}`}>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${leaderTheme.badge}`}
            >
              <RankBadgeIcon
                type={leaderTheme.badgeIcon}
                colorClass={leaderTheme.iconColor}
                sizeClass="w-4 h-4"
              />
              #1
            </span>
            <span className={`text-sm font-black tabular-nums ${leaderTheme.percentText}`}>
              {memberPercent(leader)}%
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h3 className="text-[20px] font-black text-[#1D2733] truncate">{leader.name}</h3>
            <span className={`text-[15px] font-black tabular-nums shrink-0 ${leaderTheme.countText}`}>
              {leader.current_count}{' '}
              <span className="font-bold text-[#7B8FA6]">/ {leader.target_count}</span>
            </span>
          </div>

          <DuoProgressBar
            percent={memberPercent(leader)}
            size="sm"
            variant={leaderTheme.barVariant}
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {runnersUp.map((member, index) => {
          const rank = index + 2;
          const theme = getRankTheme(rank, sorted);
          const pct = memberPercent(member);

          return (
            <div
              key={member.id}
              className={`rounded-[20px] border-2 p-3.5 sm:p-4 ${theme.card}`}
            >
              <div className="flex items-center justify-between gap-1 mb-2.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black ${theme.badge}`}
                >
                  <RankBadgeIcon
                    type={theme.badgeIcon}
                    colorClass={theme.iconColor}
                    sizeClass="w-3.5 h-3.5"
                  />
                  #{rank}
                </span>
                <span className={`text-xs font-black tabular-nums ${theme.percentText}`}>
                  {pct}%
                </span>
              </div>

              <h3 className="text-[17px] font-black text-[#1D2733] truncate">{member.name}</h3>
              <p className={`mt-0.5 mb-2.5 text-sm font-extrabold tabular-nums ${theme.countText}`}>
                {member.current_count}{' '}
                <span className="font-bold text-[#7B8FA6]">/ {member.target_count}</span>
              </p>

              <DuoProgressBar percent={pct} size="sm" variant={theme.barVariant} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
