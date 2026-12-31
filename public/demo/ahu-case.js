// Public, fictional data only. This module never imports the workspace or its stores.
// Each call builds independent records, including copies of historical evidence.
export function loadAhuSample() {
  const temperature = {
    id: 'HVAC-01', title: 'Verify the reported cooling condition',
    guidance: 'Compare reported room and supply-air readings with the stated setpoint and timestamps. A warm room alone does not establish a failed component. Do not invent normal ranges or measurements.',
    actionIds: ['check-readings']
  };
  const airflow = {
    id: 'HVAC-02', title: 'Consider an air-delivery limitation',
    guidance: 'Reported low airflow, fan alarms or filter differential-pressure evidence can justify further airflow investigation. Without such evidence, treat this only as an unconfirmed possibility and request readings. Compare against an approved site reference, never an assumed threshold.',
    cardExplanation: 'A running fan does not establish adequate airflow, and differential pressure should be compared with the approved site reference before drawing conclusions.',
    actionIds: ['check-airflow']
  };
  const disclaimer = 'Fictional, read-only example. Not an engineering procedure. No live AI or equipment connection.';
  const pill = {
    id: 'demo-ahu-cooling', version: '1.0.0', status: 'approved', domain: 'ahu_cooling',
    name: 'AHU Cooling Performance', owner: 'Demo facilities team', source: disclaimer,
    scope: 'AHU cooling complaints in the sample building.',
    rules: [temperature, airflow],
    actions: [
      {
        id: 'check-readings', title: 'Verify available temperature readings',
        instruction: 'Record the existing room and supply-air readings, their timestamps and the reported setpoint. Flag missing or inconsistent readings.',
        owner: 'Operations staff', requiresApproval: false, ruleIds: [temperature.id]
      },
      {
        id: 'check-airflow', title: 'Collect available airflow evidence',
        instruction: 'Record available airflow, fan status and filter differential-pressure readings with the approved site reference where available. Do not assume a normal range.',
        owner: 'Operations staff', requiresApproval: false, ruleIds: [airflow.id]
      }
    ],
    boundaries: ['Advisory only. No equipment changes or confirmed diagnosis.'],
    escalationConditions: ['Refer missing or conflicting evidence to a qualified engineer.']
  };
  const release = {
    active: true, disabled: false, publishedAt: '2026-06-01T08:00:00Z',
    reviewer: 'Demo administrator', pill
  };
  const caseId = 'DEMO-001';
  const question = {
    id: 'DEMO-Q1', role: 'user', state: 'complete', createdAt: '2026-06-04T10:00:00Z',
    content: 'The meeting room is 27°C with a 22°C setpoint. The fan is running, but the airflow reading is missing. Is AHU-03 faulty?'
  };
  const answer = {
    id: 'DEMO-A1', role: 'assistant', state: 'complete', createdAt: '2026-06-04T10:00:01Z',
    content: 'The temperature gap alone can’t identify a fault. A running fan doesn’t tell us how much air reached the room. Which records can we check for the same time?',
    matchedPills: [{ id: pill.id, name: pill.name, version: pill.version }],
    citations: pill.rules.map(rule => ({
      kind: 'pill', entryKind: 'rule', entryId: rule.id,
      sourceId: `pill:${pill.id}:${pill.version}:rule:${rule.id}`,
      pillId: pill.id, version: pill.version, name: pill.name, quote: rule.cardExplanation || rule.guidance
    })),
    expertRequest: { required: true, reason: 'No airflow reading was recorded for the incident.' },
    advisoryOnly: true
  };
  const feedback = {
    id: 'DEMO-EXP1', messageId: answer.id, expert: 'Maya Chen', actorId: 'demo-engineer',
    createdAt: '2026-06-04T10:12:00Z', status: 'pending_improvement', improvementBatchId: 'DEMO-B1',
    solution: 'Match the airflow trend, fan status and filter pressure log to the complaint time. Flag any missing readings instead of assuming the airflow was low.'
  };
  const change = {
    id: 'DEMO-CH1', field: 'rules', entryId: airflow.id, decision: 'pending',
    before: airflow.guidance,
    after: `${airflow.guidance} ${feedback.solution}`,
    quote: feedback.solution,
    reason: 'The current rule asks for readings without specifying which records to match in time.'
  };
  const batch = {
    id: feedback.improvementBatchId, caseId, solutionId: feedback.id,
    revision: 1, createdAt: '2026-06-04T10:13:00Z', status: 'in_review',
    experience: structuredClone(feedback), summary: 'Specify which records to compare when airflow data is missing.',
    targets: [{
      key: 'cooling', pillId: pill.id, name: pill.name, isNew: false, dependsOn: [],
      baseVersion: pill.version, baseRevision: 1, baseContent: { pill: structuredClone(pill), sources: [], examples: [] },
      changes: [change]
    }]
  };
  const incident = {
    id: caseId, title: 'Meeting room too warm', asset: 'AHU-03', location: 'Meeting room 3B',
    category: 'hvac_cooling', createdAt: question.createdAt, occurredAt: question.createdAt,
    description: question.content, observations: 'Room 27°C, setpoint 22°C, fan running. Airflow reading unavailable.',
    messages: [question, answer], expertSolutions: [feedback], improvementBatches: [batch]
  };
  return { demo: true, disclaimer, incident, release };
}
