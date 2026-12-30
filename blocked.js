// The content script adds ?reason=… when it refuses a single video, so the
// page can say why. Without one, the page was a short-video feed.

const t = (key) => chrome.i18n.getMessage(key);
const title = document.getElementById('title');
const why = document.getElementById('why');
const reason = new URLSearchParams(location.search).get('reason');

document.documentElement.lang = t('htmlLang');
for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);

if (reason === 'next') {
  title.textContent = t('blockedNextTitle');
  why.textContent = t('blockedNextWhy');
} else if (reason === 'feed') {
  title.textContent = t('blockedFeedTitle');
  why.textContent = t('rule');
}

document.getElementById('back').addEventListener('click', () => {
  if (history.length > 1) history.back();
  else window.close();
});
