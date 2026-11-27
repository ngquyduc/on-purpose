// One switch per site, and a pause that ends by itself. Every change is saved
// to storage, which the content scripts watch, and applied to the rulesets.

(async () => {
  const $ = (id) => document.getElementById(id);
  const ids = Object.keys(SVB_SITES);
  const stored = await chrome.storage.local.get({ enabled: {}, pausedUntil: 0 });
  const enabled = stored.enabled;
  let pausedUntil = stored.pausedUntil;
  const isOn = (id) => enabled[id] !== false;
  const paused = () => Date.now() < pausedUntil;

  function render() {
    const on = ids.filter(isOn).length;
    if (paused()) {
      const until = new Date(pausedUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      $('status').textContent = `Paused until ${until}`;
      $('pause').textContent = 'Resume now';
    } else {
      $('status').textContent =
        on === 0 ? 'Not blocking anything' : `Blocking on ${on} of ${ids.length} sites`;
      $('pause').textContent = `Pause for ${SVB_PAUSE_MINUTES} minutes`;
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
    text.append(el('span', 'row-name', site.name), el('span', 'row-detail', site.detail));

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
  render();
  svbSyncRulesets();
  // The pause can run out while the popup is open.
  if (paused()) setTimeout(render, pausedUntil - Date.now() + 100);
})();
