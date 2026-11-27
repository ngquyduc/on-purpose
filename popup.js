// One switch per site. A switch flips two things: the stored flag the content
// script reads, and the site's declarativeNetRequest ruleset.

(async () => {
  const $ = (id) => document.getElementById(id);
  const ids = Object.keys(SVB_SITES);
  const { enabled } = await chrome.storage.local.get({ enabled: {} });
  const isOn = (id) => enabled[id] !== false;

  function syncRulesets() {
    return chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: ids.filter(isOn).map((id) => `${id}_rules`),
      disableRulesetIds: ids.filter((id) => !isOn(id)).map((id) => `${id}_rules`),
    });
  }

  function showStatus() {
    const on = ids.filter(isOn).length;
    $('status').textContent =
      on === 0 ? 'Not blocking anything' : `Blocking on ${on} of ${ids.length} sites`;
  }

  async function setSite(id, on) {
    enabled[id] = on;
    showStatus();
    await chrome.storage.local.set({ enabled });
    await syncRulesets();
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

  showStatus();
  syncRulesets(); // make sure the rulesets match what is stored
})();
