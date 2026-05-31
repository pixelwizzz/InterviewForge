import { useState, useEffect, useCallback } from 'react';
import { getInsforgeClient } from '../lib/insforge';
import { useAuth } from '../lib/auth-context';
import { calculateReadinessScore } from '../lib/readinessScore';

export interface CategoryMastery {
  name: string;
  total: number;
  mastered: number;
  percentage: number;
}

export interface SolvedTrendPoint {
  dateLabel: string;
  count: number;
}

export interface HeatmapPoint {
  date: string;
  count: number;
}

interface DbCategorySelect {
  id: string;
  name: string;
  icon: string | null;
  topics?: Array<{ id: string; status: string }>;
}

interface DbActivitySelect {
  created_at: string;
}

export function useAnalytics() {
  const [categoryMasteries, setCategoryMasteries] = useState<CategoryMastery[]>([]);
  const [solvedTrend, setSolvedTrend] = useState<SolvedTrendPoint[]>([]);
  const [heatmapData, setHeatmapData] = useState<Record<string, number>>({});
  const [readinessScore, setReadinessScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { viewer } = useAuth();

  const fetchAnalytics = useCallback(async () => {
    if (!viewer.isAuthenticated || !viewer.id) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const insforge = getInsforgeClient();
      const today = new Date();

      // 1. Fetch Categories & Topics Mastery
      const { data: catData, error: catError } = await insforge.database
        .from('categories')
        .select('*, topics(id, status)')
        .eq('user_id', viewer.id);

      if (catError) throw catError;

      let totalTopics = 0;
      let masteredTopics = 0;
      const dbCats = (catData || []) as DbCategorySelect[];
      const masteries: CategoryMastery[] = dbCats.map((cat) => {
        const topics = cat.topics || [];
        const total = topics.length;
        const mastered = topics.filter((t) => t.status === 'mastered').length;
        const percentage = total > 0 ? Math.round((mastered / total) * 100) : 0;

        totalTopics += total;
        masteredTopics += mastered;

        return {
          name: cat.name,
          total,
          mastered,
          percentage,
        };
      });
      setCategoryMasteries(masteries);

      // 2. Fetch Questions solved in the last 7 days
      const { data: qData, error: qError } = await insforge.database
        .from('questions')
        .select('id, solved_date')
        .eq('user_id', viewer.id);

      if (qError) throw qError;

      const qList = (qData || []) as Array<{ id: string; solved_date: string | null }>;
      const qSolvedCount = qList.length;

      // Group questions by solved_date
      const qCountMap: Record<string, number> = {};
      qList.forEach((q) => {
        if (q.solved_date) {
          qCountMap[q.solved_date] = (qCountMap[q.solved_date] || 0) + 1;
        }
      });

      // Generate 7-day trend
      const trendPoints: SolvedTrendPoint[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        
        trendPoints.push({
          dateLabel: `${dayName} (${d.getDate()})`,
          count: qCountMap[dateStr] || 0,
        });
      }
      setSolvedTrend(trendPoints);

      // 3. Fetch Revisions completed count
      const { data: revData, error: revError } = await insforge.database
        .from('revisions')
        .select('id, completed_at')
        .eq('user_id', viewer.id)
        .not('completed_at', 'is', null);

      if (revError) throw revError;

      const completedRevs = revData?.length || 0;

      // 4. Fetch Mock Interviews Count
      const { data: mockData, error: mockError } = await insforge.database
        .from('mock_interviews')
        .select('id')
        .eq('user_id', viewer.id);

      if (mockError) throw mockError;
      const mockCount = mockData?.length || 0;

      // 5. Build Heatmap Data (from activity log over past 365 days)
      const { data: logData, error: logError } = await insforge.database
        .from('activity_log')
        .select('created_at')
        .eq('user_id', viewer.id);

      if (logError) throw logError;

      const heatmapPoints: Record<string, number> = {};
      const dbLogs = (logData || []) as DbActivitySelect[];
      dbLogs.forEach((l) => {
        const dateStr = l.created_at.split('T')[0];
        heatmapPoints[dateStr] = (heatmapPoints[dateStr] || 0) + 1;
      });
      setHeatmapData(heatmapPoints);

      // Calculate Composite Score
      const readiness = calculateReadinessScore({
        totalTopics,
        masteredTopics,
        questionsSolvedCount: qSolvedCount,
        completedRevisionsCount: completedRevs,
        mockInterviewsCount: mockCount,
      });
      setReadinessScore(readiness.score);

    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err instanceof Error ? err.message : 'Failed to load analytics.');
    } finally {
      setIsLoading(false);
    }
  }, [viewer.isAuthenticated, viewer.id]);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics]);

  return {
    categoryMasteries,
    solvedTrend,
    heatmapData,
    readinessScore,
    isLoading,
    error,
    refresh: fetchAnalytics,
  };
}
