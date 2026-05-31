import { useState, useEffect, useCallback } from 'react';
import { getInsforgeClient } from '../lib/insforge';
import { useAuth } from '../lib/auth-context';
import { calculateNextRevisionDate } from '../lib/spacedRepetition';

export interface Revision {
  id: string;
  topic_id: string;
  due_date: string;
  completed_at: string | null;
  rating: 'easy' | 'medium' | 'hard' | null;
  created_at: string;
  topic_title: string;
  topic_difficulty: 'easy' | 'medium' | 'hard';
  category_name: string;
  category_icon: string | null;
}

interface DbRevisionSelect {
  id: string;
  topic_id: string;
  due_date: string;
  completed_at: string | null;
  rating: 'easy' | 'medium' | 'hard' | null;
  created_at: string;
  topics?: {
    id: string;
    title: string;
    difficulty: 'easy' | 'medium' | 'hard';
    categories?: {
      id: string;
      name: string;
      icon: string | null;
    } | null;
  } | null;
}

export function useRevisions() {
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { viewer } = useAuth();

  const fetchRevisions = useCallback(async () => {
    if (!viewer.isAuthenticated || !viewer.id) {
      setRevisions([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const insforge = getInsforgeClient();

      // Deep relational select to get revision with topic and nested category details
      const { data, error: dbError } = await insforge.database
        .from('revisions')
        .select('*, topics(id, title, difficulty, categories(id, name, icon))')
        .eq('user_id', viewer.id)
        .is('completed_at', null)
        .order('due_date', { ascending: true });

      if (dbError) throw dbError;

      if (data) {
        const dbRevs = data as DbRevisionSelect[];
        const mapped: Revision[] = dbRevs.map((r) => ({
          id: r.id,
          topic_id: r.topic_id,
          due_date: r.due_date,
          completed_at: r.completed_at,
          rating: r.rating,
          created_at: r.created_at,
          topic_title: r.topics?.title || 'Unknown Topic',
          topic_difficulty: r.topics?.difficulty || 'medium',
          category_name: r.topics?.categories?.name || 'General',
          category_icon: r.topics?.categories?.icon || null,
        }));
        setRevisions(mapped);
      }
    } catch (err) {
      console.error('Error fetching revisions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch revisions.');
    } finally {
      setIsLoading(false);
    }
  }, [viewer.isAuthenticated, viewer.id]);

  useEffect(() => {
    void fetchRevisions();
  }, [fetchRevisions]);

  const completeRevision = async (
    revisionId: string,
    topicId: string,
    rating: 'easy' | 'medium' | 'hard'
  ) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const now = new Date().toISOString();

      // 1. Mark the current revision record as completed
      const { error: completeError } = await insforge.database
        .from('revisions')
        .update({
          completed_at: now,
          rating,
        })
        .eq('id', revisionId)
        .eq('user_id', viewer.id);

      if (completeError) throw completeError;

      // 2. Fetch count of completed revisions for this topic to calculate spaced repetition interval
      const { data: completedList, error: countError } = await insforge.database
        .from('revisions')
        .select('id')
        .eq('topic_id', topicId)
        .not('completed_at', 'is', null);

      if (countError) throw countError;

      // 3. Calculate next due date
      const nextDue = calculateNextRevisionDate(rating, completedList?.length || 0);

      // 4. Insert new future outstanding revision record
      const { error: nextError } = await insforge.database
        .from('revisions')
        .insert([{
          user_id: viewer.id,
          topic_id: topicId,
          due_date: nextDue,
          completed_at: null,
          rating: null,
        }]);

      if (nextError) throw nextError;

      // 5. Update the topic's next revision date
      const { error: topicError } = await insforge.database
        .from('topics')
        .update({
          next_revision_date: nextDue,
          updated_at: now,
        })
        .eq('id', topicId)
        .eq('user_id', viewer.id);

      if (topicError) throw topicError;

      // 6. Log activity
      const currentRev = revisions.find((r) => r.id === revisionId);
      await insforge.database.from('activity_log').insert([{
        user_id: viewer.id,
        action: 'revised_topic',
        entity_type: 'revision',
        entity_id: revisionId,
        metadata: {
          title: currentRev?.topic_title || 'Unknown Topic',
          rating,
          next_due: nextDue,
        },
      }]);

      await fetchRevisions();
      return { success: true };
    } catch (err) {
      console.error('Error completing revision:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to complete revision.' };
    }
  };

  return {
    revisions,
    isLoading,
    error,
    refresh: fetchRevisions,
    completeRevision,
  };
}
