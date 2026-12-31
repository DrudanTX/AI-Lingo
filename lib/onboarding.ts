export type OnboardingProgress = {
  version: 3;
  step: number;
  experience: string;
  goal: string;
  choice: number | null;
  status: 'in-progress' | 'completed' | 'skipped';
};

export const onboardingGoals=['Schoolwork','Studying','Research','Responsible use'];
export const initialOnboarding: OnboardingProgress = {
  version: 3, step: 0, experience: '', goal: '', choice: null, status: 'in-progress',
};

// Older flows had four steps, or five with a prompt exercise before the path guide.
export function migrateOnboarding(raw: (Partial<Omit<OnboardingProgress,'version'>> & {version?:number}) | null):OnboardingProgress {
 if(!raw)return {...initialOnboarding};
 const progress={...initialOnboarding,...raw,version:3 as const};
 const step=Number.isInteger(raw.step)?raw.step!:0;
 progress.step=raw.version===3?Math.max(0,Math.min(4,step)):
  raw.version===2?[0,1,3,4][Math.max(0,Math.min(3,step))]:
  [0,1,3,3,4][Math.max(0,Math.min(4,step))];
 if(raw.version!==3&&raw.version!==2){
  progress.choice=null;
  if(progress.status==='in-progress'&&progress.step>=3&&!onboardingGoals.includes(progress.goal)){
   progress.step=1;
   progress.goal='';
  }
 }
 return progress;
}
