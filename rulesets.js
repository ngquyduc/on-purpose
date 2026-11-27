// Shared by the popup and the background worker: turns each site's
// declarativeNetRequest ruleset on or off to match the stored settings.

const SVB_PAUSE_MINUTES = 15;
const SVB_RESUME_ALARM = 'svb-resume';

async function svbSyncRulesets() {
  const { enabled, pausedUntil } = await chrome.storage.local.get({ enabled: {}, pausedUntil: 0 });
  const paused = Date.now() < pausedUntil;
  const on = (id) => !paused && enabled[id] !== false;
  const ids = Object.keys(SVB_SITES);
  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: ids.filter(on).map((id) => `${id}_rules`),
    disableRulesetIds: ids.filter((id) => !on(id)).map((id) => `${id}_rules`),
  });
}
