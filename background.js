// Only here so a pause can end while the popup is closed: rulesets can't be
// switched back on from a content script.

importScripts('sites.js', 'rulesets.js');

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === SVB_RESUME_ALARM) svbSyncRulesets();
});
// A pause may also run out while the browser is closed.
chrome.runtime.onStartup.addListener(svbSyncRulesets);
chrome.runtime.onInstalled.addListener(svbSyncRulesets);
