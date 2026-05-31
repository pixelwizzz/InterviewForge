/**
 * Pure spaced repetition logic implementing the schedule intervals based on quality ratings.
 * Returns the next revision Date (as string 'YYYY-MM-DD').
 */
export function calculateNextRevisionDate(
  rating: 'easy' | 'medium' | 'hard',
  currentIntervalCount: number = 0 // How many times reviewed successfully
): string {
  const intervals = {
    easy: [1, 7, 30, 90],
    medium: [1, 3, 7, 14],
    hard: [1, 2, 4, 7],
  };

  const selectedIntervals = intervals[rating];
  // Retrieve the interval based on reviewed count, capping at the max defined interval
  const index = Math.min(currentIntervalCount, selectedIntervals.length - 1);
  const daysToAdd = selectedIntervals[index];

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + daysToAdd);

  return nextDate.toISOString().split('T')[0];
}
