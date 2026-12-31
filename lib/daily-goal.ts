export const DEFAULT_DAILY_GOAL = 5;
export const DAILY_GOAL_OPTIONS = [5, 10, 15, 20] as const;
export function isDailyGoal(value: unknown): value is typeof DAILY_GOAL_OPTIONS[number] {
  return typeof value === 'number' && DAILY_GOAL_OPTIONS.some(minutes => minutes === value);
}
