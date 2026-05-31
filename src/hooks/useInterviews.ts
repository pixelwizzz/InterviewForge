import { useState, useEffect, useCallback } from 'react';
import { getInsforgeClient } from '../lib/insforge';
import { useAuth } from '../lib/auth-context';

export interface MockInterview {
  id: string;
  company: string;
  interview_date: string;
  interview_type: 'dsa' | 'backend' | 'system_design' | 'ml' | 'devops' | 'behavioral';
  rating: number; // 1 to 5
  mistakes: string | null;
  learnings: string | null;
  created_at: string;
}

export function useInterviews() {
  const [interviews, setInterviews] = useState<MockInterview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { viewer } = useAuth();

  const fetchInterviews = useCallback(async () => {
    if (!viewer.isAuthenticated || !viewer.id) {
      setInterviews([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const insforge = getInsforgeClient();

      const { data, error: dbError } = await insforge.database
        .from('mock_interviews')
        .select('*')
        .eq('user_id', viewer.id)
        .order('interview_date', { ascending: false });

      if (dbError) throw dbError;
      setInterviews((data as MockInterview[]) || []);
    } catch (err) {
      console.error('Error fetching interviews:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch interviews.');
    } finally {
      setIsLoading(false);
    }
  }, [viewer.isAuthenticated, viewer.id]);

  useEffect(() => {
    void fetchInterviews();
  }, [fetchInterviews]);

  const createInterview = async (
    company: string,
    date: string,
    type: MockInterview['interview_type'],
    rating: number,
    mistakes: string | null,
    learnings: string | null
  ) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const { data, error: dbError } = await insforge.database
        .from('mock_interviews')
        .insert([{
          user_id: viewer.id,
          company,
          interview_date: date,
          interview_type: type,
          rating,
          mistakes,
          learnings,
        }])
        .select();

      if (dbError) throw dbError;

      // Log activity
      if (data && data[0]) {
        await insforge.database.from('activity_log').insert([{
          user_id: viewer.id,
          action: 'logged_interview',
          entity_type: 'interview',
          entity_id: data[0].id,
          metadata: { company },
        }]);
      }

      await fetchInterviews();
      return { success: true };
    } catch (err) {
      console.error('Error logging interview:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to log interview.' };
    }
  };

  const deleteInterview = async (id: string) => {
    if (!viewer.id) return { success: false, error: 'Unauthorized' };
    try {
      const insforge = getInsforgeClient();
      const { error: dbError } = await insforge.database
        .from('mock_interviews')
        .delete()
        .eq('id', id)
        .eq('user_id', viewer.id);

      if (dbError) throw dbError;

      await fetchInterviews();
      return { success: true };
    } catch (err) {
      console.error('Error deleting interview:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete interview.' };
    }
  };

  return {
    interviews,
    isLoading,
    error,
    refresh: fetchInterviews,
    createInterview,
    deleteInterview,
  };
}
