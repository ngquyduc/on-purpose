// Only here so a pause can end while the popup is closed: rulesets can't be
// switched back on from a content script.

importScripts('sites.js', 'rulesets.js');

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === SVB_RESUME_ALARM) svbSyncRulesets();
});
// A pause may also run out while the browser is closed.
chrome.runtime.onStartup.addListener(svbSyncRulesets);
chrome.runtime.onInstalled.addListener(svbSyncRulesets);
// When the popup may first ask for a rating. People who updated start counting now.
chrome.runtime.onInstalled.addListener(async () => {
  const { installedAt } = await chrome.storage.local.get('installedAt');
  if (!installedAt) await chrome.storage.local.set({ installedAt: Date.now() });
});
