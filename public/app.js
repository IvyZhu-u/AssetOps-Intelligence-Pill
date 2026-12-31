import { openSample } from './demo/sample-dialog.js';
import { jumpToSection } from './navigation.js';
import { renderLibraryPage } from './library.js';
import { escapeHtml as e, api } from './incidents.js';
import { renderStudio } from './studio.js';
import { renderCaseChat, renderCaseConversations } from './case-chat.js';
import { canonicalPath, caseRoute } from './routes.js';
import { requireSession, bindAccountIdentity, currentUser } from './session.js';
import { renderSettings } from './settings.js';
import { navigationMarkup, selectSubview, syncPageTabs } from './subpages.js';
import { syncWorkspaceHeader } from './workspace-shell.js';

const nav = document.querySelector('#nav');
const pageRoot = document.querySelector('#page');
const menu = document.querySelector('#menu-toggle');
const sample = document.querySelector('#sample');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) setMenu(false);
});
let modules = [];
let renderedPath = '';
function updateNavigation() {
  setMenu(false);
  nav.innerHTML = navigationMarkup(modules, canonicalPath(window.location.pathname));
}
function updateSubview() {
  const path = window.location.pathname;
  syncPageTabs(pageRoot, path, window.location.search, currentUser().roles.includes('admin'));
  selectSubview(pageRoot, window.location.search, path.endsWith('/compare') ? 'versions' : path.startsWith('/library') ? 'content' : path === '/settings' ? 'account' : 'draft');
  syncWorkspaceHeader(pageRoot, path, currentUser());
  document.title = document.querySelector('#page-title').textContent + ' · AssetOps';
}
function navigate(path) { window.history.pushState({}, '', canonicalPath(path)); renderRoute(); }

async function renderRoute() {
  window.scrollTo({ top: 0, behavior: 'instant' });
  const path = canonicalPath(window.location.pathname);
  if (path !== window.location.pathname) window.history.replaceState({}, '', path + window.location.search + window.location.hash);
  const active = path.split('/')[1];
  updateNavigation();
  if (renderedPath === path && pageRoot.querySelector('[data-page-panel]')) { updateSubview(); return; }
  renderedPath = path;
  const view = document.createElement('section'); view.className = 'workspace-view'; pageRoot.replaceChildren(view);
  view.innerHTML = '<p role="status">Loading...</p>';
  syncWorkspaceHeader(pageRoot, path, currentUser());
  try {
    if (active === 'cases') {
      const route = caseRoute(path); if (!route) throw new Error('Case page not found.');
      view.innerHTML = `<header class="workspace-heading"><h2>Cases</h2>${route.id || path !== '/cases' ? '<a class="back-link" href="/cases"><span class="back-arrow" aria-hidden="true">&larr;</span>All cases</a>' : ''}</header><div class="case-stage"></div>`;
      const content = view.querySelector('.case-stage');
      if (route.id || path === '/cases/new') await renderCaseChat(content, route, navigate, path.endsWith('/edit'));
      else await renderCaseConversations(content);
    } else if (path === '/settings') await renderSettings(view);
    else if (path === '/studio' || path.startsWith('/studio/')) await renderStudio(view, path, navigate);
    else if (path === '/library' || path.startsWith('/library/')) await renderLibraryPage(view, path, window.location.search);
    else throw new Error('Page not found.');
    updateSubview();
  } catch (error) { if (view.isConnected) view.innerHTML = `<p class="form-error" role="alert">${e(error.message)}</p>`; }
}

document.addEventListener('click', event => {
  if (menu.contains(event.target)) return;
  setMenu(false);
  if (event.target.closest('[data-sample]')) {
    openSample(sample);
    return;
  }
  if (!currentUser() || jumpToSection(event, document)) return;
  const link = event.target.closest('a[href^="/"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.download) return;
  event.preventDefault(); navigate(link.getAttribute('href'));
});

try {
  if (await requireSession(pageRoot)) {
    window.addEventListener('popstate', renderRoute);
    menu.hidden = false;
    document.querySelector('.topbar').hidden = false;
    new MutationObserver(() => { bindAccountIdentity(pageRoot); updateSubview(); }).observe(pageRoot, { childList: true, subtree: true });
    ({ modules } = await api('/api/modules'));
    const top = document.createElement('button'); top.className = 'page-top'; top.textContent = '↑ Back to top'; top.hidden = true;
    top.onclick = () => window.scrollTo({ top: 0, behavior: 'instant' }); document.body.append(top);
    window.addEventListener('scroll', () => { top.hidden = window.scrollY < 500; }, { passive: true });
    await renderRoute();
  }
} catch (error) { pageRoot.innerHTML = `<p class="form-error" role="alert">${e(error.message)}</p>`; }
