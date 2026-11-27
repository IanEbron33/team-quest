import { DuoProgressBar } from './DuoProgressBar';

interface TeamGoalCardProps {
  totalDone: number;
  totalGoal: number;
  percent: number;
}

export function TeamGoalCard({ totalDone, totalGoal, percent }: TeamGoalCardProps) {
  return (
    <section className="bg-white rounded-[22px] border-2 border-[#E2EFFA] shadow-[0_4px_0_#E2EFFA] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7B8FA6]">
            TEAM GOAL
          </p>
          <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[28px] font-black text-[#1D2733] leading-none tabular-nums">
              {totalDone}
            </span>
            <span className="text-[15px] font-bold text-[#7B8FA6] tabular-nums">
              / {totalGoal} literature/studies
            </span>
          </div>
        </div>

        <span className="px-3.5 py-1.5 rounded-xl bg-[#EBF6FF] text-[#1899D6] text-base font-black tabular-nums shrink-0">
          {percent}%
        </span>
      </div>

      <DuoProgressBar percent={percent} size="md" />
    </section>
  );
}
