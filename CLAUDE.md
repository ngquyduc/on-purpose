# short-video-blocker ("On Purpose")

Chrome extension (Manifest V3) that hides short-video feeds on TikTok, YouTube, Instagram and Facebook.
A single short video opens only when reached on purpose (from messages or a link). Plain JavaScript,
no build step, no package.json.

## Commands

```bash
node tests/browser.test.js   # loads the extension in Chromium against stand-in pages; set PW / EXE if Playwright or Chromium isn't found
scripts/publish.sh build     # zip to dist/on-purpose-<version>.zip (version from manifest.json)
scripts/publish.sh status    # Chrome Web Store status; upload / publish / all also exist, need store/cws.env and gcloud
```

Run locally: `chrome://extensions` > Developer mode > Load unpacked > this folder. After any change,
click reload on the extension card, and reload open tabs too.

## Layout

- `sites.js`: everything site-specific (what to hide, feed pages, single-video addresses).
- `rules/<key>.json`: declarativeNetRequest rules for full page loads.
- `content.js`: hides feed elements and judges in-page navigation (these sites are SPAs).
- `popup.*`: per-site switches and the 15-minute pause. `background.js`: restores rules after a pause.
- `blocked.*`: fallback page. `store/`: listing copy and screenshots. `PRIVACY.md`: privacy policy.
- Adding a site touches `sites.js`, a new `rules/<key>.json`, and four places in `manifest.json` (see README).

## UI rules

The UI must stay plain and native-looking:
- System font at normal weights, neutral greys, thin hairlines.
- Platform-standard blue only for active controls (see the variables in `popup.css`).
- No logo personality, no decorative branding.
The user rejected a grey-green rounded-card design and a bold road-sign design. When a design misses,
ask which direction to take before trying again.

## Gotchas

- Keep regex rules simple: Chrome silently drops a regex rule that compiles too large.
- The test proves the extension's logic only; it cannot catch the real sites changing their markup or URLs.
  That is what breaks in practice, so check the real sites by hand.
- `publish.sh` zips an explicit file list; add new runtime files to it.
- `store/cws.env` (publisher config, copied from `cws.env.example`) is not in `.gitignore`; never commit it.
