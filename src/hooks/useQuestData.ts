import { useCallback, useEffect, useState } from 'react';
import { sortLeaderboard } from '../lib/questMath';
import {
  DEFAULT_MEMBERS,
  DEFAULT_SETTINGS,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';
import type { QuestSettings, TeamMember } from '../types';

export function useQuestData() {
  const [settings, setSettings] = useState<QuestSettings | null>(
    isSupabaseConfigured ? null : DEFAULT_SETTINGS
  );
  const [members, setMembers] = useState<TeamMember[]>(
    isSupabaseConfigured ? [] : DEFAULT_MEMBERS
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async (isManualRefresh = false) => {
    if (!supabase) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isManualRefresh) {
      setRefreshing(true);
    }

    try {
      const [settingsRes, membersRes] = await Promise.all([
        supabase.from('quest_settings').select('*').eq('id', 1).single(),
        supabase.from('team_members').select('*').order('sort_order', { ascending: true }),
      ]);

      if (settingsRes.error) throw settingsRes.error;
      if (membersRes.error) throw membersRes.error;

      if (settingsRes.data) setSettings(settingsRes.data as QuestSettings);
      if (membersRes.data) setMembers(membersRes.data as TeamMember[]);
      setError(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load quest data from Supabase.';
      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    void fetchAll(false);

    const channel = client
      .channel('team-quest-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'quest_settings' },
        (payload) => {
          if (payload.new && typeof payload.new === 'object' && 'id' in payload.new) {
            setSettings(payload.new as QuestSettings);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'team_members' },
        (payload) => {
          if (payload.new && typeof payload.new === 'object' && 'id' in payload.new) {
            const updated = payload.new as TeamMember;
            setMembers((prev) =>
              prev.map((m) => (m.id === updated.id ? updated : m))
            );
          }
        }
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [fetchAll]);

  const saveMembersWithPositions = useCallback(
    async (draftMembers: TeamMember[]): Promise<boolean> => {
      const previous = members;

      const ranked = sortLeaderboard(
        draftMembers.map((m) => ({
          ...m,
          current_count: Math.max(0, Math.round(m.current_count)),
        }))
      ).map((m, index) => ({
        ...m,
        sort_order: index + 1,
      }));

      setMembers(ranked);

      if (!supabase) return true;

      const nowIso = new Date().toISOString();
      const prevById = new Map(previous.map((m) => [m.id, m]));

      const changedRows = ranked.filter((m) => {
        const old = prevById.get(m.id);
        return !old || old.current_count !== m.current_count || old.sort_order !== m.sort_order;
      });

      if (changedRows.length === 0) return true;

      try {
        const results = await Promise.all(
          changedRows.map((m) =>
            supabase!
              .from('team_members')
              .update({
                current_count: m.current_count,
                sort_order: m.sort_order,
                updated_at: nowIso,
              })
              .eq('id', m.id)
          )
        );

        const failed = results.find((r) => r.error);
        if (failed?.error) throw failed.error;

        setError(null);
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to save progress to Supabase.';
        setMembers(previous);
        setError(message);
        return false;
      }
    },
    [members]
  );

  const updateDeadline = useCallback(
    async (nextDeadlineIso: string) => {
      if (!settings) return;
      const previous = settings;
      setSettings({ ...settings, deadline: nextDeadlineIso });

      if (!supabase) return;

      const { error: updateErr } = await supabase
        .from('quest_settings')
        .update({
          deadline: nextDeadlineIso,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1);

      if (updateErr) {
        setSettings(previous);
        setError(updateErr.message);
      } else {
        setError(null);
      }
    },
    [settings]
  );

  const updateStartDate = useCallback(
    async (nextStartDate: string) => {
      if (!settings) return;
      const previous = settings;
      setSettings({ ...settings, start_date: nextStartDate });

      if (!supabase) return;

      const { error: updateErr } = await supabase
        .from('quest_settings')
        .update({
          start_date: nextStartDate,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1);

      if (updateErr) {
        setSettings(previous);
        setError(updateErr.message);
      } else {
        setError(null);
      }
    },
    [settings]
  );

  return {
    settings,
    members,
    loading,
    refreshing,
    error,
    isConfigured: isSupabaseConfigured,
    refresh: () => fetchAll(true),
    saveMembersWithPositions,
    updateDeadline,
    updateStartDate,
  };
}
