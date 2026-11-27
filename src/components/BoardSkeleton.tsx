interface BoardSkeletonProps {
  isAdmin?: boolean;
}

export function BoardSkeleton({ isAdmin = false }: BoardSkeletonProps) {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading progress board">
      {/* Header skeleton */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#D7EBFF]" />
          <div className="space-y-2">
            <div className="h-3 w-24 rounded-full bg-[#D7EBFF]" />
            <div className="h-6 w-40 rounded-full bg-[#CFE5FA]" />
          </div>
        </div>
        {isAdmin && <div className="h-9 w-20 rounded-xl bg-[#E2EFFA]" />}
      </div>

      {/* Action buttons skeleton */}
      {!isAdmin && (
        <div className="flex items-center gap-2.5">
          <div className="h-12 flex-1 rounded-2xl bg-[#BEE3FF]" />
          <div className="w-12 h-12 rounded-2xl bg-[#E2EFFA]" />
        </div>
      )}

      {/* Team goal skeleton */}
      <div className="bg-white rounded-[22px] border-2 border-[#E2EFFA] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-3 w-20 rounded-full bg-[#E2EFFA]" />
            <div className="h-7 w-44 rounded-full bg-[#D7EBFF]" />
          </div>
          <div className="h-8 w-14 rounded-xl bg-[#EBF6FF]" />
        </div>
        <div className="h-4 w-full rounded-full bg-[#E6EEF7]" />
      </div>

      {/* Tab switcher skeleton */}
      {!isAdmin && (
        <div className="h-12 rounded-2xl bg-[#E2EFFA] p-1 grid grid-cols-2 gap-1.5">
          <div className="rounded-xl bg-white/80" />
          <div className="rounded-xl bg-white/30" />
        </div>
      )}

      {/* Deadline / card skeleton */}
      <div className="bg-white rounded-[22px] border-2 border-[#E2EFFA] p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EBF6FF]" />
          <div className="space-y-2">
            <div className="h-3 w-16 rounded-full bg-[#E2EFFA]" />
            <div className="h-4 w-36 rounded-full bg-[#D7EBFF]" />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-[#F2F8FF]" />
          ))}
        </div>
      </div>

      {/* Forecast / leaderboard skeleton */}
      <div className="bg-white rounded-[22px] border-2 border-[#E2EFFA] p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="h-3 w-28 rounded-full bg-[#E2EFFA]" />
          <div className="h-6 w-24 rounded-full bg-[#EBF6FF]" />
        </div>
        <div className="h-20 rounded-2xl bg-[#EBF6FF]" />
        <div className="grid grid-cols-3 gap-2">
          <div className="h-16 rounded-xl bg-[#F4F9FF]" />
          <div className="h-16 rounded-xl bg-[#EBF6FF]" />
          <div className="h-16 rounded-xl bg-[#F4F9FF]" />
        </div>
      </div>
    </div>
  );
}
