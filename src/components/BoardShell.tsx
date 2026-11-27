import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';

interface BoardShellProps {
  children: ReactNode;
  isConfigured: boolean;
  error: string | null;
}

export function BoardShell({ children, isConfigured, error }: BoardShellProps) {
  return (
    <div className="relative z-10 min-h-screen bg-[#F4F9FF] py-5 px-4 flex justify-center">
      <main className="w-full max-w-[440px] space-y-4">
        {!isConfigured && (
          <div className="rounded-2xl bg-[#EBF6FF] border-2 border-[#BAE6FD] px-4 py-3 text-xs font-bold text-[#124B78]">
            Preview mode — add your Supabase URL &amp; anon key in{' '}
            <code className="px-1 py-0.5 rounded bg-white font-extrabold">.env</code> and run{' '}
            <code className="px-1 py-0.5 rounded bg-white font-extrabold">supabase/schema.sql</code>{' '}
            to sync live.
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-[#FFF1F2] border-2 border-[#FECDD3] px-4 py-3 flex items-start gap-2 text-xs font-bold text-[#BE123C]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
