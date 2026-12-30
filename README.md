# On Purpose

A Chrome extension that keeps short-form video out of the way on TikTok,
YouTube, Instagram and Facebook.

## The rule

Feeds of short videos are hidden and blocked. A single short video opens only
when you got to it on purpose:

- from the site's messages, or
- from a link (pasted, or clicked in another app).

On TikTok a video also opens from search results or a profile, since those
pages stay usable there. Moving on to the next video is blocked everywhere.

| Site | Blocked | Still works |
|---|---|---|
| TikTok | Home, For You, Explore, Following, Friends | Messages, search, profiles, LIVE, upload, settings |
| YouTube | Shorts feed, Shorts shelves and tiles | Everything else; a Short opened from a link plays in the normal player |
| Instagram | Reels feed and tab, video posts in the home feed | Photos, messages, a reel sent in a conversation |
| Facebook | Reels feed and shelf, reels in the news feed | Everything else, a reel opened from messages or a link |

## Using it

Click the toolbar icon for the popup:

- one switch per site, and
- **Pause for 15 minutes**, which lifts the block everywhere and puts it back
  by itself. **Resume now** ends a pause early.

## Loading it

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose this folder.

After changing any file, click the reload arrow on the extension's card.
Changes to the rules, the manifest or `content.js` do nothing until then, and
tabs that were already open keep the old code until they are reloaded.

## How it works

| File | Job |
|---|---|
| `sites.js` | Everything site-specific: what to hide, which pages are feeds, which addresses are a single video |
| `rules/*.json` | Blocks or redirects feed pages on a full page load, before the page starts |
| `content.js` | Hides feed elements, and judges each in-page move, since these sites rarely do full page loads |
| `popup.*` | The switches, the pause, and a rating link a week after install |
| `_locales/*` | Every user-facing string, in English and Vietnamese |
| `background.js` | Turns the rules back on when a pause runs out |
| `blocked.*` | The page shown when there is nowhere better to send you |

When a video is refused after a move within the site, you are put back where
you were with a short message. Where a site swaps the address in place
(TikTok's and Facebook's next-video controls) that isn't possible, and the
blocked page is shown instead.

## Adding a site

1. Add an entry to `sites.js`.
2. Add `rules/<key>.json` for full page loads.
3. Add the site to `host_permissions`, `content_scripts.matches`,
   `web_accessible_resources` and `declarative_net_request` in
   `manifest.json`, with the ruleset id `<key>_rules`.

Keep rule patterns simple. Chrome silently drops a regular-expression rule
that compiles too large, with no error shown.

## Testing

```bash
node tests/browser.test.js
```

Loads the extension into Chromium and runs it against stand-in pages served
at the real addresses, so no account is needed. It needs Playwright and a
Chromium build; set `PW` and `EXE` if they are not found automatically.

The test proves the extension's own logic. It cannot notice a site changing
its page structure or addresses, which is what has broken things in practice,
so check the real sites by hand now and then.
