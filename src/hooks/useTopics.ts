import { useState, useEffect, useCallback } from 'react';
import { getInsforgeClient } from '../lib/insforge';
import { useAuth } from '../lib/auth-context';

export interface Topic {
  id: string;
  category_id: string;
  title: string;
  notes: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'not_started' | 'learning' | 'practicing' | 'mastered';
  next_revision_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TopicWithCategory extends Topic {
  category_name?: string;
  user_id: string;
}

interface DbTopicSelect {
  id: string;
  category_id: string;
  title: string;
  notes: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'not_started' | 'learning' | 'practicing' | 'mastered';
  next_revision_date: string | null;
  created_at: string;
  updated_at: string;
  user_id: string;
  categories?: {
    name: string;
  } | null;
}

export interface TopicQuestion {
  id: string;
  topic_id: string | null;
  title: string;
  source: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  notes: string | null;
  solved_date: string | null;
  created_at: string;
}

export function useTopicsList(categoryId: string | undefined) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [categoryName, setCategoryName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { viewer } = useAuth();

  const fetchData = useCallback(async () => {
    if (!viewer.isAuthenticated || !viewer.id || !categoryId) {
      setTopics([]);
      setCategoryName('');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const insforge = getInsforgeClient();

      // Fetch category details
      const { data: catData, error: catError } = await insforge.database
        .from('categories')
        .select('name')
        .eq('id', categoryId)
        .eq('user_id', viewer.id)
        .maybeSingle();

      if (catError) throw catError;
      if (catData) {
        setCategoryName((catData as { name: string }).name);
      }

      // Fetch topics under this category
      const { data: topicsData, error: topicsError } = await insforge.database
        .from('topics')
        .select('*')
        .eq('category_id', categoryId)
        .eq('user_id', viewer.id)
        .order('created_at', { ascending: true });

      if (topicsError) throw topicsError;
      setTopics((topicsData as Topic[]) || []);
    } catch (err) {
      console.error('Error fetching topics list:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch topics.');
    } finally {
      setIsLoading(false);
    }
  }, [viewer.isAuthenticated, viewer.id, categoryId]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const createTopic = async (title: string, difficulty: 'easy' | 'medium' | 'hard', status: Topic['status'] = 'not_started') => {
    if (!viewer.id || !categoryId) return { success: false, error: 'Unauthorized or invalid category' };
    try {
      const insforge = getInsforgeClient();
      const { data, error: dbError } = await insforge.database
        .from('topics')
        .insert([{
          user_id: viewer.id,
          category_id: categoryId,
          title,
          difficulty,
          status,
          notes: '',
        }])
        .select();

      if (dbError) throw dbError;

      // Log activity
      if (data && data[0]) {
        await insforge.database.from('activity_log').insert([{
          user_id: viewer.id,
          action: 'added_topic',
          entity_type: 'topic',
          entity_id: data[0].id,
          metadata: { title },
        }]);
      }

      await fetchData();
      return { success: true, data: data?.[0] };
    } catch (err) {
      console.error('Error creating topic:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to create topic.' };
    }
  };

  return {
    topics,
    categoryName,
    isLoading,
    error,
    refresh: fetchData,
    createTopic,
  };
}

export function useTopicDetail(topicId: string | undefined) {
  const [topic, setTopic] = useState<TopicWithCategory | null>(null);
  const [questions, setQuestions] = useState<TopicQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { viewer } = useAuth();

  const fetchTopicDetail = useCallback(async () => {
    if (!viewer.isAuthenticated || !viewer.id || !topicId) {
      setTopic(null);
      setQuestions([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const insforge = getInsforgeClient();

      // Fetch topic with category relation
      const { data: topicData, error: topicError } = await insforge.database
        .from('topics')
        .select('*, categories(name)')
        .eq('id', topicId)
        .eq('user_id', viewer.id)
        .maybeSingle();

      if (topicError) throw topicError;
      
      if (!topicData) {
        setTopic(null);
        setError('Topic not found.');
        return;
      }

      const dbTopic = topicData as DbTopicSelect;

      // Map relational select
      const mappedTopic: TopicWithCategory = {
        id: dbTopic.id,
        category_id: dbTopic.category_id,
        title: dbTopic.title,
        notes: dbTopic.notes,
        difficulty: dbTopic.difficulty,
        status: dbTopic.status,
        next_revision_date: dbTopic.next_revision_date,
        created_at: dbTopic.created_at,
        updated_at: dbTopic.updated_at,
        user_id: dbTopic.user_id,
        category_name: dbTopic.categories?.name,
      };
      setTopic(mappedTopic);

      // Fetch linked questions
      const { data: questionsData, error: questionsError } = await insforge.database
        .from('questions')
        .select('*')
        .eq('topic_id', topicId)
        .eq('user_id', viewer.id)
        .order('created_at', { ascending: false });

      if (questionsError) throw questionsError;
      setQuestions(questionsData || []);
    } catch (err) {
      console.error('Error fetching topic detail:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch topic details.');
    } finally {
      setIsLoading(false);
    }
  }, [viewer.isAuthenticated, viewer.id, topicId]);

  useEffect(() => {
    void fetchTopicDetail();
  }, [fetchTopicDetail]);

  const updateTopic = async (updates: Partial<Topic>) => {
    if (!viewer.id || !topicId) return { success: false, error: 'Unauthorized or invalid topic' };
    try {
      const insforge = getInsforgeClient();
      const { error: dbError } = await insforge.database
        .from('topics')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', topicId)
        .eq('user_id', viewer.id)
        .select();

      if (dbError) throw dbError;

      // Log activity if key fields changed
      if (updates.status || updates.notes) {
        await insforge.database.from('activity_log').insert([{
          user_id: viewer.id,
          action: updates.status ? 'revised_topic' : 'updated_notes',
          entity_type: 'topic',
          entity_id: topicId,
          metadata: {
            title: topic?.title,
            status: updates.status,
          },
        }]);
      }

      await fetchTopicDetail();
      return { success: true };
    } catch (err) {
      console.error('Error updating topic:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update topic.' };
    }
  };

  const deleteTopic = async () => {
    if (!viewer.id || !topicId) return { success: false, error: 'Unauthorized or invalid topic' };
    try {
      const insforge = getInsforgeClient();
      const { error: dbError } = await insforge.database
        .from('topics')
        .delete()
        .eq('id', topicId)
        .eq('user_id', viewer.id);

      if (dbError) throw dbError;
      return { success: true };
    } catch (err) {
      console.error('Error deleting topic:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete topic.' };
    }
  };

  return {
    topic,
    questions,
    isLoading,
    error,
    refresh: fetchTopicDetail,
    updateTopic,
    deleteTopic,
  };
}
