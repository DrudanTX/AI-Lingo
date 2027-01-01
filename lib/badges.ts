import {lessons,vocabulary} from './data.ts';
import {learningModules} from './modules.ts';
import {longestGoalStreak} from './goal-streak.ts';
import {labTools} from './lab-tools.ts';

export type BadgeRule =
 | {kind:'module'; slug:string}
 | {kind:'vocabulary'}
 | {kind:'lab-tools'}
 | {kind:'daily-goal'}
 | {kind:'first-lesson'}
 | {kind:'final-challenge'}
 | {kind:'streak'; days:number}
 | {kind:'event'; event:AchievementEvent};
export type AchievementEvent = 'lab-prompt' | 'reference-source' | `lab-tool:${string}`;
export type BadgePlan = {id:string;title:string;description:string;rule:BadgeRule};

// These rules drive both the profile and unlock notifications.
export const badgePlans:readonly BadgePlan[] = [
 {id:'first-lesson',title:'First Steps',description:'Complete your first lesson.',rule:{kind:'first-lesson'}},
 {id:'daily-goal',title:'Goal Getter',description:'Meet your daily learning goal for the first time.',rule:{kind:'daily-goal'}},
 {id:'prompt',title:'Prompt Builder',description:'Build a complete prompt in the Practice Lab.',rule:{kind:'event',event:'lab-prompt'}},
 {id:'glossary',title:'Glossary Master',description:'Learn every term in the glossary.',rule:{kind:'vocabulary'}},
 {id:'reference-explorer',title:'Source Scout',description:'Open an external source from Research & Sources.',rule:{kind:'event',event:'reference-source'}},
 {id:'tool-scout',title:'Tool Scout',description:'Explore every AI tool listed in the Practice Lab.',rule:{kind:'lab-tools'}},
 {id:'streak',title:'Three-Day Streak',description:'Meet your daily learning goal on three consecutive days.',rule:{kind:'streak',days:3}},
 {id:'foundations',title:'AI Foundations',description:'Complete every lesson in AI Foundations.',rule:{kind:'module',slug:'foundations'}},
 {id:'practical',title:'Practical AI',description:'Complete every lesson in Practical AI.',rule:{kind:'module',slug:'practical'}},
 {id:'responsible',title:'Responsible AI',description:'Complete every lesson in Responsible AI.',rule:{kind:'module',slug:'responsible'}},
 {id:'final-challenge',title:'Final Challenge Finisher',description:'Complete the final challenge.',rule:{kind:'final-challenge'}},
];
type BadgeState = {
 completedLessons:readonly string[];
 finalChallengeCompleted?:boolean;
 learnedVocabulary:readonly string[];
 goalMetDates:readonly string[];
 achievementEvents:readonly AchievementEvent[];
};
export function badgeProgress(plan:BadgePlan,state:BadgeState):{current:number;total:number} {
 const rule=plan.rule;
 if(rule.kind==='module'){
  const module=learningModules.find(m=>m.slug===rule.slug);
  const ids=lessons.filter(l=>module?.units.includes(l.unit)).map(l=>l.id);
  return {current:ids.filter(id=>state.completedLessons.includes(id)).length,total:ids.length};
 }
 if(rule.kind==='vocabulary')return {
  current:vocabulary.filter(term=>state.learnedVocabulary.includes(term.id)).length,total:vocabulary.length
 };
 if(rule.kind==='lab-tools')return {current:labTools.filter(tool=>state.achievementEvents.includes((`lab-tool:${tool.id}`) as AchievementEvent)).length,total:labTools.length};
 if(rule.kind==='daily-goal')return {current:Number(state.goalMetDates.length>0),total:1};
 if(rule.kind==='first-lesson')return {current:Number(state.completedLessons.length>0),total:1};
 if(rule.kind==='final-challenge')return {current:Number(state.finalChallengeCompleted===true),total:1};
 if(rule.kind==='streak')return {current:Math.min(longestGoalStreak(state.goalMetDates),rule.days),total:rule.days};
 return {current:Number(state.achievementEvents.includes(rule.event)),total:1};
}
export function earnedBadgeIds(state:BadgeState):string[] {
 return badgePlans.filter(plan=>{
  const {current,total}=badgeProgress(plan,state);
  return total>0 && current>=total;
 }).map(plan=>plan.id);
}
export function badgeProgressUnit(rule:BadgeRule):string {
 if(rule.kind==='module')return 'Lessons';
 if(rule.kind==='vocabulary')return 'Terms';
 if(rule.kind==='lab-tools')return 'Tools';
 if(rule.kind==='streak')return 'Days';
 return 'Milestone';
}
