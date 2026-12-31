import {test} from 'node:test';
import assert from 'node:assert/strict';
import {badgePlans,badgeProgress,earnedBadgeIds} from '../lib/badges.ts';
import {lessons,vocabulary,research} from '../lib/data.ts';
import {goalStreak,longestGoalStreak,qualifiesForGoal} from '../lib/goal-streak.ts';

const empty={completedLessons:[],learnedVocabulary:[],readResearchBriefs:[],goalMetDates:[],achievementEvents:[]};
test('badge plans have unique ids and nonzero targets',()=>{
 assert.equal(new Set(badgePlans.map(b=>b.id)).size,8);
 for(const plan of badgePlans)assert.ok(badgeProgress(plan,empty).total>0);
 assert.deepEqual(earnedBadgeIds(empty),[]);
});
test('unit and glossary badges require every relevant item',()=>{
 const state={...empty,completedLessons:lessons.map(l=>l.id),learnedVocabulary:vocabulary.map(v=>v.id)};
 assert.deepEqual(earnedBadgeIds(state),['foundations','practical','responsible','glossary']);
 assert.ok(!earnedBadgeIds({...state,learnedVocabulary:state.learnedVocabulary.slice(1)}).includes('glossary'));
 const practical=badgePlans.find(b=>b.id==='practical')!;
 assert.deepEqual(badgeProgress(practical,{...empty,completedLessons:['prompt-engineering','prompt-engineering','removed-lesson']}),
  {current:1,total:lessons.filter(l=>l.unit==='Using AI').length});
});
test('research counts distinct current briefs and requires all of them',()=>{
 const plan=badgePlans.find(b=>b.id==='research')!;
 const ids=research.map(brief=>brief.id);
 assert.deepEqual(badgeProgress(plan,{...empty,readResearchBriefs:[ids[0],ids[0],'removed-brief']}),
  {current:1,total:ids.length});
 assert.ok(!earnedBadgeIds({...empty,readResearchBriefs:ids.slice(1)}).includes('research'));
 assert.ok(earnedBadgeIds({...empty,readResearchBriefs:ids}).includes('research'));
});
test('goal, streak and prompt badges reflect qualifying actions',()=>{
 const state={...empty,goalMetDates:['2026-12-29','2026-12-30','2026-12-31'],
  achievementEvents:['lab-prompt'] as const};
 assert.deepEqual(earnedBadgeIds(state),['daily-goal','streak','prompt']);
 assert.deepEqual(earnedBadgeIds({...empty,goalMetDates:['2026-12-29','2026-12-31']}),['daily-goal']);
});
test('only goal days count, with a grace period until today ends',()=>{
 assert.equal(qualifiesForGoal(299,5),false);
 assert.equal(qualifiesForGoal(300,5),true);
 const dates=['2026-12-29','2026-12-30','2026-12-31'];
 assert.equal(goalStreak(dates,'2027-01-01'),3);
 assert.equal(goalStreak(dates,'2027-01-02'),0);
 assert.equal(longestGoalStreak([...dates,'2027-01-03']),3);
 assert.equal(goalStreak(['2026-03-07','2026-03-08','2026-03-09'],'2026-03-09'),3);
});
