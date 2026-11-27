import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { QuestSettings, TeamMember } from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured =
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project-id') &&
  supabaseAnonKey.length > 20 &&
  !supabaseAnonKey.includes('your-supabase-anon-key');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const DEFAULT_SETTINGS: QuestSettings = {
  id: 1,
  title: 'TEAM QUEST',
  subtitle: 'Progress Board',
  deadline: '2026-12-07T18:00:00+08:00',
  start_date: '2026-11-27',
};

export const DEFAULT_MEMBERS: TeamMember[] = [
  { id: 1, name: 'Ebron', current_count: 10, target_count: 50, sort_order: 1 },
  { id: 2, name: 'Regato', current_count: 7, target_count: 50, sort_order: 2 },
  { id: 3, name: 'Labaclado', current_count: 7, target_count: 50, sort_order: 3 },
  { id: 4, name: 'Alisna', current_count: 7, target_count: 50, sort_order: 4 },
  { id: 5, name: 'Castino', current_count: 7, target_count: 50, sort_order: 5 },
];
