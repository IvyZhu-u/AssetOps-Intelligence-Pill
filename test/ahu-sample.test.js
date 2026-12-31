import test from 'node:test';
import assert from 'node:assert/strict';
import { loadAhuSample } from '../public/demo/ahu-case.js';
import { ahuPill } from '../triage.js';
import { retrieveCaseKnowledge } from '../case-knowledge.js';
import { validateCaseAnswer } from '../case-conversation-agent.js';
import { validateImprovementPlan, beforeValue, buildBatchItems } from '../improvement-plan.js';

test('sample citations match the released snapshot and the source AHU material', () => {
  const { demo, incident, release } = loadAhuSample();
  assert.equal(demo, true);
  assert.equal(incident.asset, 'AHU-03');
  assert.equal(incident.messages.length, 2);
  const [question, answer] = incident.messages;
  assert.equal(question.role, 'user');
  assert.equal(answer.role, 'assistant');
  assert.match(question.content, /airflow reading is missing/);
  assert.equal(release.active, true);
  assert.equal(release.pill.status, 'approved');
  assert.notEqual(release.pill.id, ahuPill.id);
  assert.equal(ahuPill.status, 'demo');

  const [{ pill, entries }] = retrieveCaseKnowledge(incident, [release.pill], question.content);
  const sources = entries.filter(e => e.kind === 'rule').map(entry => {
    const original = ahuPill.rules.find(r => r.id === entry.id);
    const rule = pill.rules.find(r => r.id === entry.id);
    assert.equal(rule.guidance, original.guidance);
    if (rule.cardExplanation) assert.ok(original.cardExplanation.includes(rule.cardExplanation));
    return {
      sourceId: `pill:${pill.id}:${pill.version}:rule:${entry.id}`,
      text: [entry.text, rule.cardExplanation].filter(Boolean).join('\n')
    };
  });
  assert.deepEqual(answer.citations.map(ref => ref.entryId), ['HVAC-01', 'HVAC-02']);
  for (const ref of answer.citations) {
    assert.equal(ref.version, pill.version);
    assert.equal(ref.pillId, pill.id);
  }
  validateCaseAnswer({ answer: answer.content, citations: answer.citations }, sources);
});

test('one expert note links to one pending proposal for the original rule and version', () => {
  const { incident, release } = loadAhuSample();
  const { pill } = release;
  assert.equal(incident.expertSolutions.length, 1);
  assert.equal(incident.improvementBatches.length, 1);
  const [note] = incident.expertSolutions;
  const [batch] = incident.improvementBatches;
  assert.equal(note.messageId, incident.messages[1].id);
  assert.equal(batch.caseId, incident.id);
  assert.equal(batch.solutionId, note.id);
  assert.equal(batch.id, note.improvementBatchId);
  assert.equal(batch.status, 'in_review');
  assert.equal(batch.targets.length, 1);
  const [target] = batch.targets;
  assert.equal(target.baseVersion, pill.version);
  assert.equal(target.changes.length, 1);
  const [change] = target.changes;
  assert.equal(change.before, beforeValue(pill, change.field, change.entryId));
  assert.ok(incident.messages[1].citations.some(ref => ref.entryId === change.entryId));
  assert.equal(change.decision, 'pending');
  assert.ok(change.after.includes(note.solution));
  validateImprovementPlan(batch, { experience: note, pills: [pill] });
  assert.throws(() => buildBatchItems(batch), /Accept or exclude/);
});

test('editing a disposable proposal cannot affect the published rule or a fresh load', () => {
  const first = loadAhuSample();
  const baseline = structuredClone(first);
  const [batch] = first.incident.improvementBatches;
  const [target] = batch.targets;
  const [change] = target.changes;
  change.decision = 'accepted';
  const [item] = buildBatchItems(batch);
  assert.equal(beforeValue(item.content.pill, change.field, change.entryId), change.after);
  target.baseContent.pill.rules.length = 0;
  batch.experience.solution = '';
  assert.deepEqual(first.release, baseline.release);
  assert.deepEqual(first.incident.expertSolutions, baseline.incident.expertSolutions);
  assert.deepEqual(loadAhuSample(), baseline);
});
