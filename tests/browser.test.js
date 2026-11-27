// Browser test. Loads the real extension into Chromium and runs it against
// fake Instagram, TikTok and YouTube pages served at the real addresses, so
// no account is needed and nothing depends on what the sites show today.
//
// Run:  node tests/browser.test.js
// Needs Playwright and a Chromium it can drive. Point PW at the playwright
// package and EXE at the browser if they are not found automatically.

const fs = require('fs');
const os = require('os');
const path = require('path');

const EXT = path.resolve(__dirname, '..');
const firstExisting = (dirs, tail) => {
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir).sort().reverse()) {
      const full = path.join(dir, name, tail);
      if (fs.existsSync(full)) return full;
    }
  }
  return null;
};
const PW = process.env.PW || firstExisting([path.join(os.homedir(), '.npm/_npx')], 'node_modules/playwright');
const EXE =
  process.env.EXE ||
  firstExisting(
    [path.join(os.homedir(), 'Library/Caches/ms-playwright')],
    'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
  );
if (!PW || !EXE) {
  console.log('Playwright or its Chromium was not found. Set PW and EXE.');
  process.exit(2);
}
const { chromium } = require(PW);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const I = 'https://www.instagram.com';
const T = 'https://www.tiktok.com';
const Y = 'https://www.youtube.com';

const post = (id, kind, video) =>
  `<article id="${id}"><a href="/${kind}/${id}/">1h</a>${video ? '<video></video>' : '<img alt="photo">'}</article>`;
const html = (body) =>
  `<!doctype html><title>fake</title><style>article{height:300px;margin:8px;background:#ddd}</style><main>${body}</main>`;
const FEED = html(
  post('P1', 'p', false) + post('V1', 'p', true) + post('V2', 'p', true) + post('V3', 'reel', true) +
    post('P2', 'p', false) + post('V4', 'p', true) + post('P3', 'p', false)
);
// A conversation. Clicking a bubble moves in-page to /p/ID/ and opens a dialog
// holding the post, which is what Instagram does for a shared reel.
const DIRECT = html(`<button id="reel">shared reel</button><button id="photo">shared photo</button>
<script>
  const open = (id, video) => { history.pushState({}, '', '/p/' + id + '/');
    setTimeout(() => document.body.insertAdjacentHTML('beforeend', '<div role="dialog"><article id="' + id + '"><a href="/p/' + id + '/">now</a>' + (video ? '<video></video>' : '<img>') + '</article></div>'), 300); };
  reel.onclick = () => open(window.nextId || 'DMREEL', true);
  photo.onclick = () => open('DMPHOTO', false);
</script>`);
// A page with links that move in-page, like a search results page.
const LINKS = (links) =>
  html(links.map(([id, to]) => `<button id="${id}" onclick="history.pushState({}, '', '${to}')">${id}</button>`).join(''));

let passed = 0;
let failed = 0;
function check(name, got, want) {
  const ok = got === want;
  ok ? passed++ : failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n        got    ${got}\n        wanted ${want}`}`);
}

(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'shortstop-test-'));
  const ctx = await chromium.launchPersistentContext(profile, {
    executablePath: EXE,
    headless: true,
    viewport: { width: 1000, height: 800 },
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
  });
  const page = ctx.pages()[0];
  const serve = (pattern, body) => page.route(pattern, (r) => r.fulfill({ contentType: 'text/html', body }));
  await serve(`${I}/`, FEED);
  await serve(/instagram\.com\/direct\/t\/1\/$/, DIRECT);
  await page.route(/instagram\.com\/p\/[A-Z0-9]+\/$/, (r) =>
    r.fulfill({ contentType: 'text/html', body: html(post(r.request().url().split('/')[4], 'p', true)) })
  );
  await serve(/tiktok\.com\/messages$/, LINKS([['video', '/@a/video/111'], ['feed', '/foryou']]));
  await serve(/tiktok\.com\/business-suite\/messages/, LINKS([['video', '/@a/video/222']]));
  await serve(/tiktok\.com\/(live|upload|tiktokstudio|setting|inbox|@[^/]+\/(photo\/|live))/, html('page'));
  await serve(/tiktok\.com\/foryou/, html('feed'));
  await serve(/tiktok\.com\/search/, LINKS([['video', '/@a/video/333']]));
  await serve(/tiktok\.com\/@someone$/, LINKS([['video', '/@someone/video/444']]));
  await serve(/tiktok\.com\/@[^/]+\/video\//, html('video'));
  await serve(/youtube\.com\/results/, LINKS([['short', '/shorts/abcdef123']]));
  await serve(/youtube\.com\/(watch|shorts\/)/, html('player'));
  await serve(`${Y}/`, html('home'));
  await serve(/instagram\.com\/reels?\//, html('reels'));

  const where = () => page.url().replace(/^chrome-extension:\/\/[a-z]+/, 'ext:');
  const message = () =>
    page.evaluate(() => {
      const ours = [...document.querySelectorAll('[role="status"]')].map((e) => e.textContent.trim()).filter(Boolean);
      return ours[ours.length - 1] || 'no message';
    });
  const lines = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('article')]
        .filter((a) => a.offsetHeight > 0)
        .map((a) => (a.hasAttribute('data-svb-covered') ? `[${a.getAttribute('data-svb-label')}]` : a.id))
        .join(' ')
    );
  const open = async (url, wait = 900) => {
    await page.goto(url).catch(() => {});
    await sleep(wait);
  };
  const click = async (id, wait = 1500) => {
    await page.click(`#${id}`);
    await sleep(wait);
  };

  console.log('\nInstagram');
  await open(`${I}/`);
  check('feed: runs of video posts share one line', await lines(), 'P1 [3 video posts hidden] P2 [Video post hidden] P3');
  await page.evaluate(() => {
    history.pushState({}, '', '/p/V4/');
    document.body.insertAdjacentHTML('beforeend', '<div role="dialog"><article id="V4d"><a href="/p/V4/">x</a><video></video></article></div>');
  });
  await sleep(1500);
  check('video post opened from the feed: back on the feed', where(), `${I}/`);
  check('…with the feed message', await message(), 'Short videos only open from your messages or a link.');

  await open(`${I}/direct/t/1/`);
  await click('reel');
  check('reel opened from a conversation is shown', `${where()} ${await lines()}`, `${I}/p/DMREEL/ DMREEL`);
  await page.evaluate(() => { window.nextId = 'NEXT1'; document.querySelector('#reel').click(); });
  await sleep(1600);
  check('moving on to the next reel: back on the one you were sent', where(), `${I}/p/DMREEL/`);
  check('…with the next-video message', await message(), 'Moving on to the next video is blocked.');
  check('…and the page is not left hidden', await page.evaluate(() => getComputedStyle(document.documentElement).visibility), 'visible');
  await open(`${I}/direct/t/1/`);
  await click('photo');
  check('a shared photo opens', `${where()} ${await lines()}`, `${I}/p/DMPHOTO/ DMPHOTO`);
  await open(`${I}/p/SOLO1/`);
  check('a video post opened from a link is shown', await lines(), 'SOLO1');
  await open(`${I}/reel/LINK1/`);
  check('a reel opened from a link stays open', where(), `${I}/reel/LINK1/`);
  await open(`${I}/reels/`);
  check('Reels feed shows the blocked page', where(), 'ext:/blocked.html');
  const extensionId = page.url().match(/chrome-extension:\/\/([a-z]+)/)[1];

  console.log('\nTikTok');
  await open(`${T}/messages`);
  await click('video');
  check('video opened from messages stays open', where(), `${T}/@a/video/111`);
  await page.evaluate(() => history.pushState({}, '', '/@b/video/112'));
  await sleep(1500);
  check('moving on to the next video: back on the first', where(), `${T}/@a/video/111`);
  check('…with the next-video message', await message(), 'Moving on to the next video is blocked.');
  // TikTok's next arrow replaces the address in place, so "back" can't undo it.
  await page.evaluate(() => history.replaceState({}, '', '/@b/video/113'));
  await sleep(1500);
  check('next video by an in-place address change: the blocked page', where(), 'ext:/blocked.html?reason=next');
  await open(`${T}/messages`);
  await click('feed');
  check('For You clicked from messages: back in messages', where(), `${T}/messages`);
  check('…with the feed-page message', await message(), "That page is a short-video feed, so it's blocked.");
  await open(`${T}/business-suite/messages?from=homepage`);
  check('business-suite messages stay open (no redirect loop)', where(), `${T}/business-suite/messages?from=homepage`);
  await click('video');
  check('video opened from business-suite messages stays open', where(), `${T}/@a/video/222`);
  await open(`${T}/foryou`);
  check('For You goes to messages', where(), `${T}/messages`);
  await open(`${T}/`);
  check('the home feed goes to messages', where(), `${T}/messages`);
  await open(`${T}/explore`);
  check('Explore goes to messages', where(), `${T}/messages`);
  await open(`${T}/search?q=cats`);
  check('search stays open', where(), `${T}/search?q=cats`);
  await click('video');
  check('video opened from search stays open', where(), `${T}/@a/video/333`);
  await open(`${T}/@someone`);
  check('a profile stays open', where(), `${T}/@someone`);
  await click('video');
  check('video opened from a profile stays open', where(), `${T}/@someone/video/444`);
  await page.evaluate(() => history.pushState({}, '', '/@someone/video/445'));
  await sleep(1500);
  check('…but not the next one after it', where(), `${T}/@someone/video/444`);
  for (const path of ['/live', '/@someone/live', '/upload', '/tiktokstudio', '/setting', '/@someone/photo/777', '/inbox']) {
    await open(`${T}${path}`);
    check(`${path} stays open`, where(), `${T}${path}`);
  }
  await open(`${T}/@c/video/999`);
  check('a video opened from a link stays open', where(), `${T}/@c/video/999`);

  console.log('\nYouTube');
  await open(`${Y}/results?search_query=x`);
  await click('short');
  check('Short clicked in search results: back on the results', where(), `${Y}/results?search_query=x`);
  check('…with the feed message', await message(), 'Short videos only open from your messages or a link.');
  await open(`${Y}/shorts/abcdef123`, 1500);
  check('a Short opened from a link plays in the normal player', where(), `${Y}/watch?v=abcdef123`);
  await open(`${Y}/shorts`);
  check('the Shorts feed goes to the home page', where(), `${Y}/`);

  console.log('\nPopup');
  const popup = await ctx.newPage();
  await popup.setViewportSize({ width: 300, height: 420 });
  await popup.goto(`chrome-extension://${extensionId}/popup.html`);
  await sleep(400);
  check('four sites, each with one switch and nothing else', `${await popup.locator('.sites li').count()} rows, ${await popup.locator('.sites input').count()} switches, ${await popup.locator('button').count()} button`, '4 rows, 4 switches, 1 button');
  check('status line', await popup.textContent('#status'), 'Blocking on 4 of 4 sites');
  await popup.locator('.sites li', { hasText: 'Instagram' }).locator('input').click();
  await sleep(500);
  check('switching Instagram off', await popup.textContent('#status'), 'Blocking on 3 of 4 sites');
  await page.bringToFront();
  await open(`${I}/`);
  check('with Instagram off, feed videos show', await lines(), 'P1 V1 V2 V3 P2 V4 P3');
  await open(`${I}/reels/`);
  check('…and the Reels feed opens', where(), `${I}/reels/`);
  await open(`${T}/foryou`);
  check('…while TikTok is still blocked', where(), `${T}/messages`);
  await popup.bringToFront();
  await popup.locator('.sites li', { hasText: 'Instagram' }).locator('input').click();
  await sleep(500);
  await page.bringToFront();
  await open(`${I}/reels/`);
  check('switching Instagram back on blocks the Reels feed again', where(), 'ext:/blocked.html');

  console.log('\nPause');
  await popup.bringToFront();
  check('the button offers a pause', await popup.textContent('#pause'), 'Pause for 15 minutes');
  await popup.click('#pause');
  await sleep(500);
  check('pausing shows when it ends', /^Paused until \d{1,2}:\d{2}/.test(await popup.textContent('#status')), true);
  check('…and the button becomes Resume', await popup.textContent('#pause'), 'Resume now');
  await page.bringToFront();
  await open(`${I}/reels/`);
  check('while paused, the Reels feed opens', where(), `${I}/reels/`);
  await open(`${T}/foryou`);
  check('…and so does TikTok For You', where(), `${T}/foryou`);
  await open(`${I}/`);
  check('…and feed videos show', await lines(), 'P1 V1 V2 V3 P2 V4 P3');
  await popup.bringToFront();
  await popup.click('#pause');
  await sleep(500);
  check('Resume now ends the pause', await popup.textContent('#status'), 'Blocking on 4 of 4 sites');
  await page.bringToFront();
  await sleep(600);
  check('the open feed collapses its videos again without a reload', await lines(), 'P1 [3 video posts hidden] P2 [Video post hidden] P3');
  await open(`${I}/reels/`);
  check('…and the Reels feed is blocked again', where(), 'ext:/blocked.html');
  // A pause that runs out by itself: a short one, set directly.
  await open(`${I}/`);
  await popup.evaluate(() => chrome.storage.local.set({ pausedUntil: Date.now() + 2500 }));
  await sleep(700);
  check('a running pause shows feed videos', await lines(), 'P1 V1 V2 V3 P2 V4 P3');
  await sleep(2800);
  check('when it runs out, the open page is blocked again by itself', await lines(), 'P1 [3 video posts hidden] P2 [Video post hidden] P3');

  console.log(`\n${passed} passed, ${failed} failed`);
  await ctx.close();
  fs.rmSync(profile, { recursive: true, force: true });
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.log('TEST SCRIPT ERROR', e.message.split('\n').slice(0, 3).join(' | '));
  process.exit(3);
});
