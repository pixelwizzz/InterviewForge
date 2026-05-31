import { useState, useEffect, useCallback } from 'react';
import { getInsforgeClient } from '../lib/insforge';
import { useAuth } from '../lib/auth-context';

export interface Question {
  id: string;
  topic_id: string | null;
  title: string;
  source: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  notes: string | null;
  solved_date: string | null;
  created_at: string;
}

export interface QuestionWithTopic extends Question {
  topic_title?: string;
}

interface DbQuestion {
  id: string;
  topic_id: string | null;
  title: string;
  source: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  notes: string | null;
  solved_date: string | null;
  created_at: string;
  topics?: {
    id: string;
    title: string;
  } | null;
}

export function useQuestions() {
  const [questions, setQuestions] = useState<QuestionWithTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { viewer } = useAuth();

  const fetchQuestions = useCallback(async () => {
    if (!viewer.isAuthenticated || !viewer.id) {
      setQuestions([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const insforge = getInsforgeClient();

      // Fetch questions with topic titles
      const { data, error: dbError } = await insforge.database
        .from('questions')
        .select('*, topics(id, title)')
        .eq('user_id', viewer.id)
        .order('created_at', { ascending: false });

      if (dbError) throw dbError;

      if (data) {
        const dbQs = data as DbQuestion[];
        const mapped: QuestionWithTopic[] = dbQs.map((q) => ({
          id: q.id,
          topic_id: q.topic_id || null,
          title: q.title,
          source: q.source || null,
          difficulty: q.difficulty,
          notes: q.notes || null,
          solved_date: q.solved_date || null,
          created_at: q.created_at,
          topic_title: q.topics?.title || undefined,
        }));
        setQuestions(mapped);
      }
    } catch (err) {
      console.error('Error fetching questions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch questions.');
    } finally {
      setIsLoading(false);
    }
  }, [viewer.isAuthenticated, viewer.id]);

  useEffect(() => {
    void fetchQuestions();
  }, [fetchQuestions]);

  const createQuestion = async (
    title: string,
    difficulty: 'easy' | 'medium' | 'hard',
    source: string | null = null,
    topicId: string | null = null,
    notes: string | null = null,
    solvedDate: string | null = new Date().toISOString().split('T')[0],
  ) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const { data, error: dbError } = await insforge.database
        .from('questions')
        .insert([{
          user_id: viewer.id,
          topic_id: topicId || null,
          title,
          source,
          difficulty,
          notes,
          solved_date: solvedDate,
        }])
        .select();

      if (dbError) throw dbError;

      // Log activity
      if (data && data[0]) {
        await insforge.database.from('activity_log').insert([{
          user_id: viewer.id,
          action: 'solved_question',
          entity_type: 'question',
          entity_id: data[0].id,
          metadata: { title, difficulty },
        }]);
      }

      await fetchQuestions();
      return { success: true, data: data?.[0] };
    } catch (err) {
      console.error('Error creating question:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to create question.' };
    }
  };

  const updateQuestion = async (id: string, updates: Partial<Question>) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const { error: dbError } = await insforge.database
        .from('questions')
        .update({
          ...updates,
        })
        .eq('id', id)
        .eq('user_id', viewer.id)
        .select();

      if (dbError) throw dbError;

      await fetchQuestions();
      return { success: true };
    } catch (err) {
      console.error('Error updating question:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update question.' };
    }
  };

  const deleteQuestion = async (id: string) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const { error: dbError } = await insforge.database
        .from('questions')
        .delete()
        .eq('id', id)
        .eq('user_id', viewer.id);

      if (dbError) throw dbError;

      await fetchQuestions();
      return { success: true };
    } catch (err) {
      console.error('Error deleting question:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete question.' };
    }
  };

  return {
    questions,
    isLoading,
    error,
    refresh: fetchQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion,
  };
}
