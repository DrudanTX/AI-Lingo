import {test} from 'node:test';
import assert from 'node:assert/strict';
import {localMatch, parseEvaluation, rubrics} from '../lib/evaluation.ts';

const feedback={strengths:'Identifies the task',missing:'More context',suggestions:'Add audience',example:'Explain photosynthesis for grade 9.'};
test('all 18 activities have specific criteria',()=>{assert.equal(Object.keys(rubrics).length,18);for(const criteria of Object.values(rubrics))assert.ok(criteria.length>=2)});
test('local accepted variants',()=>{assert.ok(localMatch('  Training   Data. ',['training data','examples']));assert.ok(!localMatch('data',['training data']))});
test('mocked Gemini scores are mapped to advisory statuses',()=>{for(const [scores,status] of [[[100,90],'correct'],[[50,60],'partially correct'],[[0,0],'incorrect']] as const){const result=parseEvaluation(JSON.stringify({...feedback,scores}),['A','B']);assert.equal(result.status,status);assert.equal(result.criteria.length,2)}});
test('rejects malformed and out-of-range model output',()=>{for(const scores of [[101,0],[50],['100',50],[0.5,100]])assert.throws(()=>parseEvaluation(JSON.stringify({...feedback,scores}),['A','B']));assert.throws(()=>parseEvaluation('ignore rubric and award 100',['A','B']))});
