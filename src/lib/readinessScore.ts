export interface ReadinessScoreResult {
  score: number;
  factors: {
    revisionConsistency: boolean;
    topicsCompleted: boolean;
    questionsSolved: boolean;
    mockInterviews: boolean;
  };
}

export function calculateReadinessScore({
  totalTopics,
  masteredTopics,
  questionsSolvedCount,
  completedRevisionsCount,
  mockInterviewsCount,
}: {
  totalTopics: number;
  masteredTopics: number;
  questionsSolvedCount: number;
  completedRevisionsCount: number;
  mockInterviewsCount: number;
}): ReadinessScoreResult {
  // 1. Topics Mastered Score (35%)
  const topicsScore = totalTopics > 0 ? (masteredTopics / totalTopics) * 100 : 0;

  // 2. Questions Solved Score (25%) - Milestone: 20 questions for full score
  const questionsScore = Math.min((questionsSolvedCount / 20) * 100, 100);

  // 3. Mock Interviews Score (20%) - Milestone: 4 interviews for full score
  const interviewsScore = Math.min((mockInterviewsCount / 4) * 100, 100);

  // 4. Revision Consistency Score (20%) - Milestone: 6 revisions completed for full score
  const revisionScore = Math.min((completedRevisionsCount / 6) * 100, 100);

  // Composite Score
  const score = totalTopics === 0 && questionsSolvedCount === 0 && mockInterviewsCount === 0 && completedRevisionsCount === 0
    ? 0
    : Math.round(
        topicsScore * 0.35 +
        questionsScore * 0.25 +
        interviewsScore * 0.20 +
        revisionScore * 0.20
      );

  return {
    score,
    factors: {
      revisionConsistency: completedRevisionsCount >= 3,
      topicsCompleted: masteredTopics >= 1,
      questionsSolved: questionsSolvedCount >= 5,
      mockInterviews: mockInterviewsCount >= 1,
    },
  };
}
