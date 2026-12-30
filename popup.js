// One switch per site, and a pause that ends by itself. Every change is saved
// to storage, which the content scripts watch, and applied to the rulesets.

(async () => {
  const $ = (id) => document.getElementById(id);
  const t = (key, ...values) => chrome.i18n.getMessage(key, values.map(String));
  document.documentElement.lang = t('htmlLang');
  for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
  $('dismiss').setAttribute('aria-label', t('dismiss'));
  $('dismiss').title = t('dismiss');

  const ids = Object.keys(SVB_SITES);
  const stored = await chrome.storage.local.get({
    enabled: {},
    pausedUntil: 0,
    installedAt: 0,
    reviewDone: false,
  });
  const enabled = stored.enabled;
  let pausedUntil = stored.pausedUntil;
  const isOn = (id) => enabled[id] !== false;
  const paused = () => Date.now() < pausedUntil;

  function render() {
    const on = ids.filter(isOn).length;
    if (paused()) {
      const until = new Date(pausedUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      $('status').textContent = t('statusPaused', until);
      $('pause').textContent = t('resume');
    } else {
      $('status').textContent = on === 0 ? t('statusNothing') : t('statusBlocking', on, ids.length);
      $('pause').textContent = t('pause', SVB_PAUSE_MINUTES);
    }
    $('pause').hidden = on === 0 && !paused();
  }

  async function setSite(id, on) {
    enabled[id] = on;
    render();
    await chrome.storage.local.set({ enabled });
    await svbSyncRulesets();
  }

  async function togglePause() {
    pausedUntil = paused() ? 0 : Date.now() + SVB_PAUSE_MINUTES * 60 * 1000;
    render();
    await chrome.storage.local.set({ pausedUntil });
    if (pausedUntil) chrome.alarms.create(SVB_RESUME_ALARM, { when: pausedUntil + 500 });
    else chrome.alarms.clear(SVB_RESUME_ALARM);
    await svbSyncRulesets();
  }

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const svgNs = 'http://www.w3.org/2000/svg';

  for (const id of ids) {
    const site = SVB_SITES[id];

    const icon = document.createElementNS(svgNs, 'svg');
    icon.setAttribute('class', 'site-icon');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    const shape = document.createElementNS(svgNs, 'path');
    shape.setAttribute('d', site.icon);
    icon.append(shape);

    const text = el('span', 'site-text');
    text.append(el('span', 'row-name', site.name), el('span', 'row-detail', t(site.detail)));

    const box = el('input');
    box.type = 'checkbox';
    box.setAttribute('role', 'switch');
    box.checked = isOn(id);
    box.addEventListener('change', () => setSite(id, box.checked));

    const label = el('label');
    label.append(icon, text, box);
    const li = el('li');
    li.append(label);
    $('sites').append(li);
  }

  $('pause').addEventListener('click', togglePause);

  // The same line for everyone, a week in; rating or dismissing ends it.
  const week = 7 * 24 * 60 * 60 * 1000;
  $('review').hidden = stored.reviewDone || !stored.installedAt || Date.now() - stored.installedAt < week;
  const endReview = () => {
    $('review').hidden = true;
    return chrome.storage.local.set({ reviewDone: true });
  };
  $('rate').addEventListener('click', async (event) => {
    event.preventDefault();
    await endReview(); // before the new tab takes focus and closes the popup
    chrome.tabs.create({ url: $('rate').href });
  });
  $('dismiss').addEventListener('click', endReview);

  render();
  svbSyncRulesets();
  // The pause can run out while the popup is open.
  if (paused()) setTimeout(render, pausedUntil - Date.now() + 100);
})();
