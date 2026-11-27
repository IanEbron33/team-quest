import { Clock, Pencil } from 'lucide-react';
import { useState } from 'react';
import {
  formatDeadline,
  fromLocalDateTimeInput,
  getCountdownParts,
  pad2,
  toLocalDateTimeInput,
} from '../lib/questMath';

interface DeadlineCardProps {
  deadlineIso: string;
  now: Date;
  isAdmin?: boolean;
  onSaveDeadline?: (nextIso: string) => Promise<void>;
}

export function DeadlineCard({
  deadlineIso,
  now,
  isAdmin = false,
  onSaveDeadline,
}: DeadlineCardProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const countdown = getCountdownParts(deadlineIso, now);

  const openEditor = () => {
    setDraft(toLocalDateTimeInput(deadlineIso));
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || !onSaveDeadline) return;
    setSaving(true);
    try {
      await onSaveDeadline(fromLocalDateTimeInput(draft));
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const tiles = [
    { label: 'DAYS', value: pad2(countdown.days) },
    { label: 'HRS', value: pad2(countdown.hours) },
    { label: 'MINS', value: pad2(countdown.minutes) },
    { label: 'SECS', value: pad2(countdown.seconds) },
  ];

  return (
    <section className="bg-white rounded-[22px] border-2 border-[#E2EFFA] shadow-[0_4px_0_#E2EFFA] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#EBF6FF] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-[#1CB0F6]" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7B8FA6]">
              DEADLINE
            </p>
            <p className="text-[15px] font-extrabold text-[#1D2733] truncate">
              {formatDeadline(deadlineIso)}
            </p>
          </div>
        </div>

        {isAdmin && !editing && (
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#D7EBFF] border-b-[3px] text-xs font-extrabold uppercase tracking-wide text-[#1899D6] hover:bg-[#F0F7FF] active:translate-y-[1px] active:border-b-2 transition shrink-0 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" strokeWidth={2.5} />
            EDIT
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="bg-[#F4F9FF] border border-[#D5EBFF] rounded-2xl p-3.5 space-y-3">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-[#5A7088]">
            Set Target Date &amp; Time
            <input
              type="datetime-local"
              required
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="mt-1.5 w-full rounded-xl bg-white border-2 border-[#C7E4FE] px-3 py-2 text-sm font-bold text-[#1D2733] focus:outline-none focus:border-[#1CB0F6]"
            />
          </label>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-3.5 py-2 rounded-xl bg-white border-2 border-[#DCEAF7] text-xs font-extrabold uppercase text-[#64748B] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#1CB0F6] border-b-4 border-[#1899D6] text-xs font-extrabold uppercase tracking-wide text-white hover:brightness-105 active:translate-y-[1px] active:border-b-2 disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Deadline'}
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-4 gap-2.5">
          {tiles.map((tile) => (
            <div
              key={tile.label}
              className="bg-[#F2F8FF] border border-[#D5EBFF] rounded-2xl py-3 px-1 text-center"
            >
              <div className="text-[22px] sm:text-[24px] font-black text-[#1899D6] leading-none tabular-nums">
                {tile.value}
              </div>
              <div className="mt-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#64748B]">
                {tile.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
