# Chrome Web Store listing for On Purpose

Text to paste into the Developer Dashboard. Each heading is the name of a
field there.

## Store listing tab

### Name

Taken from the manifest: `On Purpose: Block Shorts & Reels, Keep Your DMs`

People search the store for "block shorts", "reels blocker" and the like,
and on Google for "block reels but keep messages", where no other extension
shows up. The name, summary and first lines carry those words. Keep the
store's limits in mind: name 75 characters, summary 132.

### Summary

Taken from the manifest description:

> Block YouTube Shorts, Instagram and Facebook Reels and the TikTok feed. A video a friend sends you in messages still opens.

### Description

```
Block YouTube Shorts, Instagram Reels, Facebook Reels and the TikTok For You feed without losing your messages. A reel or Short a friend sends you still opens.

Most Shorts and Reels blockers are all or nothing: the endless feed stays, or the video a friend sent you breaks too. On Purpose blocks the feed and keeps the conversation.

HOW IT WORKS
Short-video feeds are hidden and blocked. A single short video opens only when you got to it on purpose: from a site's messages (DMs), or from a link someone sent you. Moving on to the next video is blocked, so one video stays one video.

WHAT IT BLOCKS ON EACH SITE
• YouTube Shorts: hides Shorts shelves, tiles and the Shorts tab, and blocks the Shorts feed. A Short opened from a link plays in the normal player, where there is nothing to swipe to.
• Instagram Reels: blocks the Reels feed and tab, and collapses video posts in your home feed to a single line. Photos and DMs are untouched, and a reel sent in a conversation opens normally.
• Facebook Reels: hides the Reels shelf and reels in your news feed, and blocks the Reels feed. A reel opened from your messages or a link plays.
• TikTok: blocks the home feed, For You, Explore, Following and Friends. Messages, search, profiles, LIVE and your account pages keep working.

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
- `screenshot-3-message.png` (YouTube search with Shorts hidden and the
  message shown when one is refused)

Worth adding by hand: a signed-in feed with video posts collapsed. It was
left out here because it would show a personal feed.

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

https://github.com/ngquyduc/on-purpose/blob/master/PRIVACY.md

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
