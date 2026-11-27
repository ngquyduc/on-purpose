// The content script adds ?reason=… when it refuses a single video, so the
// page can say why. Without one, the page was a short-video feed.

const title = document.getElementById('title');
const why = document.getElementById('why');
const reason = new URLSearchParams(location.search).get('reason');
const rule = 'A short video only opens from your messages or a link someone sent you.';

if (reason === 'next') {
  title.textContent = 'That was the next video';
  why.textContent = `${rule} Moving on to the one after it is blocked.`;
} else if (reason === 'feed') {
  title.textContent = 'This video came from a feed';
  why.textContent = rule;
}

document.getElementById('back').addEventListener('click', () => {
  if (history.length > 1) history.back();
  else window.close();
});
