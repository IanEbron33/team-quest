import { ArrowLeft, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BoardHeaderProps {
  title: string;
  subtitle: string;
  isAdmin?: boolean;
}

export function BoardHeader({ title, subtitle, isAdmin = false }: BoardHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-[#1CB0F6] border-b-4 border-[#1899D6] flex items-center justify-center shrink-0 shadow-sm">
          <Star className="w-6 h-6 text-white fill-white" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#1899D6]">
            {title}
          </p>
          <h1 className="text-[26px] font-black tracking-tight text-[#1D2733] leading-tight">
            {isAdmin ? 'Admin Panel' : subtitle}
          </h1>
        </div>
      </div>

      {isAdmin && (
        <Link
          to="/"
          data-export-ignore="true"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border-2 border-[#DCEAF7] border-b-4 text-xs font-extrabold uppercase tracking-wide text-[#1899D6] hover:bg-[#F0F7FF] active:translate-y-[1px] active:border-b-2 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.75} />
          Board
        </Link>
      )}
    </header>
  );
}
