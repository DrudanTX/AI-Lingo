export type OnboardingProgress = {
  step: number;
  experience: string;
  goal: string;
  choice: number | null;
  status: 'in-progress' | 'completed' | 'skipped';
};

export const initialOnboarding: OnboardingProgress = {
  step: 0, experience: '', goal: '', choice: null, status: 'in-progress',
};
