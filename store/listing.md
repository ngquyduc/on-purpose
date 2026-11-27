# Chrome Web Store listing for On Purpose

Text to paste into the Developer Dashboard. Each heading is the name of a
field there.

## Store listing tab

### Name

Taken from the manifest: `On Purpose: short video blocker`

### Summary

Taken from the manifest description:

> Hides short-video feeds on TikTok, YouTube, Instagram and Facebook. A short video only opens when you meant to open it.

### Description

```
On Purpose keeps short-form video out of your way without cutting you off from the people who send it to you.

THE RULE
Feeds of short videos are hidden and blocked. A single short video opens only when you got to it on purpose: from a site's messages, or from a link someone sent you. Moving on to the next video is blocked, so one video stays one video.

WHAT IT DOES ON EACH SITE
• TikTok: blocks the home feed, For You, Explore, Following and Friends. Messages, search, profiles, LIVE and your account pages keep working.
• YouTube: hides Shorts shelves and tiles and blocks the Shorts feed. A Short opened from a link plays in the normal player, where there is nothing to swipe to.
• Instagram: blocks the Reels feed and collapses video posts in your home feed to a single line. Photos and messages are untouched, and a reel sent in a conversation opens normally.
• Facebook: hides the Reels shelf and reels in your news feed, and blocks the Reels feed. A reel opened from messages or a link plays.

WHEN SOMETHING IS BLOCKED
You stay on the page you were on and a short message tells you why. Only a blocked page you opened directly shows a full "blocked" screen.

TAKING A BREAK
One switch per site, and a "Pause for 15 minutes" button that lifts the block everywhere and puts it back by itself, so a break does not turn into two weeks.

PRIVACY
No data is collected or sent anywhere. There is no account, no server and no analytics. Your settings stay in your browser.

NOTES
• Works on the desktop websites, not in the phone apps.
• Some hiding relies on the sites being set to English.
• On Purpose is not affiliated with TikTok, YouTube, Instagram or Facebook.
```

### Category

Productivity → Workflow & Planning (or "Well-being" if offered)

### Language

English

### Store icon

`icons/128.png`

### Screenshots (1280×800)

In `store/`:

- `screenshot-1-popup.png`
- `screenshot-2-blocked.png`

Worth adding by hand before submitting: one of a real feed with video posts
collapsed, and one of the message shown when a video is refused. Real pages
sell the extension better than these two do.

## Privacy practices tab

### Single purpose

```
On Purpose blocks short-form video feeds on TikTok, YouTube, Instagram and Facebook, while allowing a single short video that the user opened deliberately from messages or a link.
```

### Permission justifications

**storage**
```
Saves the user's own settings on their device: which of the four sites are switched on, and when a pause ends.
```

**alarms**
```
Turns blocking back on when the user's 15-minute pause runs out, even if the popup is closed.
```

**declarativeNetRequestWithHostAccess**
```
Redirects or blocks short-video feed pages (for example the Reels feed or the Shorts feed) on the four supported sites when they are opened directly. The rules are static, ship with the extension, and apply only to those sites.
```

**Host permissions** (tiktok.com, youtube.com, instagram.com, facebook.com)
```
The extension works only on these four sites. A content script hides short-video shelves, tabs and feed posts there, and checks the address of each in-page move to decide whether a single video may open. No page content is collected or sent anywhere.
```

**Remote code**

Select "No, I am not using remote code". All code ships in the package.

### Data usage

Tick nothing under "What user data do you plan to collect". Then certify all
three statements:

- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

### Privacy policy URL

Needs a public address. The text is in `PRIVACY.md`; publish it somewhere
public (a public GitHub repository or gist works) and paste that link.

## Distribution tab

- Visibility: Public, or Unlisted to try it with a few people first
- Regions: all
- Price: free

## Things reviewers may ask about

- **Site logos in the popup.** They identify which site each switch controls.
  They are single-colour glyphs, and the description states there is no
  affiliation.
- **Broad-looking host access.** It is limited to four named sites, and the
  justification above explains each use.
