// The public preview is static. It never requests workspace or incident data.
export const sampleButton = '<button class="primary try-case" data-sample>Try sample case <span aria-hidden="true">→</span></button>';

export function welcomeMarkup() {
  return `<section class="welcome">
    <div class="welcome-copy">
      <div class="kicker">Facility operations</div>
      <h1>Expert guidance for<br><span>facility incidents.</span></h1>
      <p>Report a problem and see which steps your team recommends. Each <strong>Pill</strong> is a knowledge pack of expert rules, actions and operating limits.</p>
      <div class="welcome-actions">${sampleButton}<small>No sign-in required</small></div>
    </div>
    <img class="facility-art" src="/icons/facility.svg" width="600" height="466" alt="Air handler AHU-03 serving a warm meeting room">
  </section>
  <section class="tour" aria-label="Inside the workspace">
    <article><img src="/icons/clipboard-list.svg" alt=""><h2>Cases</h2><p>Describe an incident, check the evidence and bring in an expert when needed.</p></article>
    <article><img src="/icons/library.svg" alt=""><h2>Pill Library</h2><p>Look up approved guidance and see which version informed a decision.</p></article>
    <article><img src="/icons/flask-conical.svg" alt=""><h2>Pill Studio</h2><p>Turn a field note into a draft, review the changes and publish a new version.</p></article>
  </section>`;
}
