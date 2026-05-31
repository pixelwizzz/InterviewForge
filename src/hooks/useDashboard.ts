import { useState, useEffect, useCallback } from 'react';
import { getInsforgeClient } from '../lib/insforge';
import { useAuth } from '../lib/auth-context';
import { calculateReadinessScore } from '../lib/readinessScore';

export interface DashboardCategoryProgress {
  name: string;
  progress: number;
  count: number;
  completed: number;
}

export interface DashboardRevision {
  topic: string;
  category: string;
  due: string;
  color: 'red' | 'amber' | 'green';
}

export interface DashboardActivity {
  action: string;
  detail: string;
  time: string;
}

export interface DashboardGoal {
  id: string;
  text: string;
  checked: boolean;
}

interface DbCategorySelect {
  id: string;
  name: string;
  icon: string | null;
  topics?: Array<{ id: string; status: string }>;
}

interface DbRevisionSelect {
  id: string;
  due_date: string;
  topics?: {
    id: string;
    title: string;
    categories?: {
      name: string;
    } | null;
  } | null;
}

interface DbActivitySelect {
  id: string;
  action: string;
  created_at: string;
  metadata?: {
    title?: string;
    rating?: string;
    company?: string;
  } | null;
}

export function useDashboard() {
  const [progressData, setProgressData] = useState<DashboardCategoryProgress[]>([]);
  const [upcomingRevisions, setUpcomingRevisions] = useState<DashboardRevision[]>([]);
  const [readinessScore, setReadinessScore] = useState(0);
  const [readinessFactors, setReadinessFactors] = useState<Array<{ label: string; active: boolean }>>([]);
  const [goals, setGoals] = useState<DashboardGoal[]>([]);
  const [recentActivity, setRecentActivity] = useState<DashboardActivity[]>([]);
  const [overdueCount, setOverdueCount] = useState(0);
  const [todayCount, setTodayCount] = useState(0);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { viewer } = useAuth();

  const fetchDashboardData = useCallback(async () => {
    if (!viewer.isAuthenticated || !viewer.id) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const insforge = getInsforgeClient();
      const todayStr = new Date().toISOString().split('T')[0];

      // 1. Fetch Categories & Topics Progress
      const { data: catData, error: catError } = await insforge.database
        .from('categories')
        .select('*, topics(id, status)')
        .eq('user_id', viewer.id);

      if (catError) throw catError;

      let totalTopicsCount = 0;
      let masteredTopicsCount = 0;
      const dbCats = (catData || []) as DbCategorySelect[];
      const mappedProgress: DashboardCategoryProgress[] = dbCats.map((cat) => {
        const topics = cat.topics || [];
        const total = topics.length;
        const completed = topics.filter((t) => t.status === 'mastered').length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

        totalTopicsCount += total;
        masteredTopicsCount += completed;

        return {
          name: cat.name,
          progress,
          count: total,
          completed,
        };
      });
      setProgressData(mappedProgress);

      // 2. Fetch Pending Revisions (Priority queue)
      const { data: revData, error: revError } = await insforge.database
        .from('revisions')
        .select('*, topics(id, title, categories(name))')
        .eq('user_id', viewer.id)
        .is('completed_at', null)
        .order('due_date', { ascending: true })
        .limit(5);

      if (revError) throw revError;

      let localOverdue = 0;
      let localToday = 0;
      const dbRevs = (revData || []) as DbRevisionSelect[];
      const mappedRevs: DashboardRevision[] = dbRevs.map((r) => {
        let dueLabel = 'Upcoming';
        let color: 'red' | 'amber' | 'green' = 'green';

        if (r.due_date < todayStr) {
          dueLabel = 'Overdue';
          color = 'red';
          localOverdue++;
        } else if (r.due_date === todayStr) {
          dueLabel = 'Today';
          color = 'amber';
          localToday++;
        } else {
          const diffDays = Math.ceil((new Date(r.due_date).getTime() - new Date(todayStr).getTime()) / (1000 * 60 * 60 * 24));
          dueLabel = diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`;
        }

        return {
          topic: r.topics?.title || 'Unknown Topic',
          category: r.topics?.categories?.name || 'General',
          due: dueLabel,
          color,
        };
      });
      setUpcomingRevisions(mappedRevs);
      setOverdueCount(localOverdue);
      setTodayCount(localToday);

      // 3. Fetch Questions Solved Count
      const { data: qData, error: qError } = await insforge.database
        .from('questions')
        .select('id')
        .eq('user_id', viewer.id);
      
      if (qError) throw qError;
      const questionsSolved = qData?.length || 0;

      // 4. Fetch Completed Revisions Count
      const { data: completedRevData, error: completedRevError } = await insforge.database
        .from('revisions')
        .select('id')
        .eq('user_id', viewer.id)
        .not('completed_at', 'is', null);

      if (completedRevError) throw completedRevError;
      const completedRevs = completedRevData?.length || 0;

      // 5. Fetch Mock Interviews Count
      const { data: mockData, error: mockError } = await insforge.database
        .from('mock_interviews')
        .select('id')
        .eq('user_id', viewer.id);

      if (mockError) throw mockError;
      const mockInterviews = mockData?.length || 0;

      // Calculate Composite Readiness Score
      const readiness = calculateReadinessScore({
        totalTopics: totalTopicsCount,
        masteredTopics: masteredTopicsCount,
        questionsSolvedCount: questionsSolved,
        completedRevisionsCount: completedRevs,
        mockInterviewsCount: mockInterviews,
      });

      setReadinessScore(readiness.score);
      setReadinessFactors([
        { label: 'Revision Consistency', active: readiness.factors.revisionConsistency },
        { label: 'Topics Completed', active: readiness.factors.topicsCompleted },
        { label: 'Questions Solved', active: readiness.factors.questionsSolved },
        { label: 'Mock Interviews', active: readiness.factors.mockInterviews },
      ]);

      // 6. Fetch Recent Activity Logs
      const { data: logData, error: logError } = await insforge.database
        .from('activity_log')
        .select('*')
        .eq('user_id', viewer.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (logError) throw logError;

      const formatRelativeTime = (isoString: string) => {
        const diffMs = new Date().getTime() - new Date(isoString).getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHrs = Math.floor(diffMins / 60);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHrs < 24) return `${diffHrs} hours ago`;
        return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      };

      const dbLogs = (logData || []) as DbActivitySelect[];
      const mappedActivity: DashboardActivity[] = dbLogs.map((l) => {
        let action = 'Activity';
        let detail = '';

        if (l.action === 'solved_question') {
          action = 'Solved Question';
          detail = l.metadata?.title || 'Coding task';
        } else if (l.action === 'added_topic') {
          action = 'Added Topic';
          detail = l.metadata?.title || 'New concept';
        } else if (l.action === 'revised_topic') {
          action = 'Revised Topic';
          detail = `${l.metadata?.title || 'Concept'} (Rating: ${l.metadata?.rating || 'easy'})`;
        } else if (l.action === 'logged_interview') {
          action = 'Logged Interview';
          detail = `Mock interview with ${l.metadata?.company || 'Company'}`;
        }

        return {
          action,
          detail,
          time: formatRelativeTime(l.created_at),
        };
      });
      setRecentActivity(mappedActivity);

      // 7. Generate Checklist Goals Dynamically
      const generatedGoals: DashboardGoal[] = [];

      // Add revision goals if outstanding due today
      if (revData && revData.length > 0) {
        const dbRevList = revData as DbRevisionSelect[];
        const pendingToday = dbRevList.filter((r) => r.due_date <= todayStr);
        pendingToday.slice(0, 2).forEach((r) => {
          generatedGoals.push({
            id: `rev-${r.id}`,
            text: `Revise: ${r.topics?.title || 'due topic'}`,
            checked: false,
          });
        });
      }

      // Default progressive goals
      if (questionsSolved < 5) {
        generatedGoals.push({
          id: 'goal-q',
          text: 'Solve 1 coding question in the tracker',
          checked: false,
        });
      }

      if (mockInterviews === 0) {
        generatedGoals.push({
          id: 'goal-mock',
          text: 'Log your first Mock Interview entry in the Journal',
          checked: false,
        });
      }

      if (totalTopicsCount === 0) {
        generatedGoals.push({
          id: 'goal-topic',
          text: 'Create your first topic under Categories',
          checked: false,
        });
      }

      // Add baseline check list if everything is empty/done
      if (generatedGoals.length === 0) {
        generatedGoals.push(
          { id: 'baseline-1', text: 'Review daily spaced revisions queue', checked: true },
          { id: 'baseline-2', text: 'Solve 1 Medium/Hard technical question', checked: false }
        );
      }

      // Read checkbox states from localStorage to maintain checking persistence!
      const storedChecked = localStorage.getItem(`forge_goals_${viewer.id}`);
      if (storedChecked) {
        const checkedIds = JSON.parse(storedChecked) as string[];
        generatedGoals.forEach((g) => {
          if (checkedIds.includes(g.id)) {
            g.checked = true;
          }
        });
      }

      setGoals(generatedGoals);
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, [viewer.isAuthenticated, viewer.id]);

  useEffect(() => {
    void fetchDashboardData();
  }, [fetchDashboardData]);

  const toggleGoal = (goalId: string) => {
    if (!viewer.id) return;
    
    setGoals((prev) => {
      const next = prev.map((g) => (g.id === goalId ? { ...g, checked: !g.checked } : g));
      
      // Save checked states in localStorage
      const checkedIds = next.filter((g) => g.checked).map((g) => g.id);
      localStorage.setItem(`forge_goals_${viewer.id}`, JSON.stringify(checkedIds));
      
      return next;
    });
  };

  return {
    progressData,
    upcomingRevisions,
    readinessScore,
    readinessFactors,
    goals,
    recentActivity,
    overdueCount,
    todayCount,
    isLoading,
    error,
    refresh: fetchDashboardData,
    toggleGoal,
  };
}
