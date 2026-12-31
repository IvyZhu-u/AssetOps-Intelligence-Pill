import { loadAhuSample } from './ahu-case.js';

export function openSample(dialog) {
  const { incident, disclaimer } = loadAhuSample();
  const [question, answer] = incident.messages;
  const [feedback] = incident.expertSolutions;
  const [batch] = incident.improvementBatches;
  const [target] = batch.targets;
  const [change] = target.changes;

  const set = (selector, value) => { dialog.querySelector(selector).textContent = value; };
  set('.kicker', `Sample case · ${incident.asset}`);
  set('#sample-title', incident.title);
  set('[data-report]', question.content);
  set('[data-answer]', answer.content);
  const [source] = answer.citations;
  set('[data-source]', `${source.name} · v${source.version}`);
  const evidence = dialog.querySelector('[data-evidence]');
  evidence.replaceChildren();
  for (const ref of answer.citations) {
    const quote = dialog.ownerDocument.createElement('p');
    quote.textContent = `${ref.entryId} · ${ref.quote}`;
    evidence.append(quote);
  }
  set('[data-expert]', `${feedback.expert} · Facilities engineer`);
  set('[data-feedback]', feedback.solution);
  set('[data-proposal]', `${change.entryId} · ${batch.summary}`);
  set('[data-before]', change.before);
  const appended = change.after.startsWith(change.before);
  set('[data-edit-label]', appended ? 'Proposed addition' : 'Proposed rule');
  set('[data-after]', appended ? change.after.slice(change.before.length).trim() : change.after);
  set('[data-disclaimer]', disclaimer);

  dialog.querySelectorAll('details').forEach(section => { section.open = false; });
  dialog.showModal();
  dialog.scrollTop = 0;
}
