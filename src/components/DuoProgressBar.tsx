export type BarVariant = 'blue' | 'gold' | 'silver' | 'bronze' | 'red';

interface DuoProgressBarProps {
  percent: number;
  size?: 'sm' | 'md';
  variant?: BarVariant;
}

const BAR_COLORS: Record<BarVariant, { track: string; fill: string }> = {
  blue: { track: 'bg-[#E6EEF7]', fill: 'bg-[#1CB0F6]' },
  gold: { track: 'bg-[#FEF3C7]', fill: 'bg-[#F59E0B]' },
  silver: { track: 'bg-[#E2E8F0]', fill: 'bg-[#94A3B8]' },
  bronze: { track: 'bg-[#FFEDD5]', fill: 'bg-[#CD7F32]' },
  red: { track: 'bg-[#FFE4E6]', fill: 'bg-[#EF4444]' },
};

export function DuoProgressBar({
  percent,
  size = 'md',
  variant = 'blue',
}: DuoProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const heightClass = size === 'sm' ? 'h-3' : 'h-4';
  const shineHeight = size === 'sm' ? 'h-1 mt-0.5 mx-1' : 'h-1.5 mt-1 mx-1.5';
  const theme = BAR_COLORS[variant];

  return (
    <div
      className={`w-full ${heightClass} rounded-full ${theme.track} overflow-hidden`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {clamped > 0 && (
        <div
          className={`h-full rounded-full ${theme.fill} transition-all duration-500 ease-out min-w-[14px] flex flex-col`}
          style={{ width: `${clamped}%` }}
        >
          <div className={`${shineHeight} rounded-full bg-white/40`} />
        </div>
      )}
    </div>
  );
}
