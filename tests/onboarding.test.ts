import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialOnboarding,migrateOnboarding} from '../lib/onboarding.ts';
import {DEFAULT_DAILY_GOAL,DAILY_GOAL_OPTIONS,isDailyGoal} from '../lib/daily-goal.ts';

test('new onboarding starts at the introduction',()=>{
 assert.deepEqual(migrateOnboarding(null),initialOnboarding);
});
test('legacy practice and tour steps lead to the path guide',()=>{
 for(const step of [2,3]){
  const result=migrateOnboarding({step,goal:'Research',choice:1,status:'in-progress'});
  assert.equal(result.step,3);
  assert.equal(result.choice,null);
  assert.equal(result.goal,'Research');
 }
});
test('legacy final step and completion status are preserved',()=>{
 const result=migrateOnboarding({step:4,status:'completed',goal:'Schoolwork'});
 assert.equal(result.step,4);
 assert.equal(result.status,'completed');
 assert.equal(result.version,3);
});
test('an unsupported legacy goal is collected again when still onboarding',()=>{
 const result=migrateOnboarding({step:2,status:'in-progress',goal:'Productivity'});
 assert.equal(result.step,1);
 assert.equal(result.goal,'');
});
test('v2 progress maps around the new goal step',()=>{
 for(const [oldStep,newStep] of [[0,0],[1,1],[2,3],[3,4]]){
  assert.equal(migrateOnboarding({version:2,step:oldStep,status:'in-progress'}).step,newStep);
 }
});
test('current progress is bounded to five steps',()=>{
 assert.equal(migrateOnboarding({...initialOnboarding,step:99}).step,4);
 assert.equal(migrateOnboarding({...initialOnboarding,step:-1}).step,0);
});
test('daily goals default to five minutes and accept only supported choices',()=>{
 assert.equal(DEFAULT_DAILY_GOAL,5);
 assert.ok(DAILY_GOAL_OPTIONS.every(isDailyGoal));
 for(const value of [0,7,100,'5',null,undefined])assert.equal(isDailyGoal(value),false);
});
