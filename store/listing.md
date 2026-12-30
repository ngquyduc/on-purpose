# Chrome Web Store listing for On Purpose

Text to paste into the Developer Dashboard. Each heading is the name of a
field there.

## Store listing tab

### Name

Taken from `extName` in `_locales/*/messages.json`:

- English: `On Purpose: Block Shorts & Reels, Keep Your DMs`
- Vietnamese: `On Purpose: Chặn Reels, Shorts, TikTok, vẫn xem được video bạn gửi`

People search the store for "block shorts", "reels blocker" and the like,
and on Google for "block reels but keep messages" (InstaBlocker and other
extensions show up there too). The English name already has those words and
is still outside the top 10 for most of them, so ratings and installs matter
more now than extra keywords. Vietnamese searches are the easier opening.

Store limits: name 75 characters, summary 132. The listing policy counts
"unnatural repetition of the same keyword more than 5 times" as spam, so keep
each of Reels, Shorts, TikTok and "chặn" to 5 or fewer per description.

### Summary

Taken from `extDescription` in the same files:

> Block YouTube Shorts, Instagram and Facebook Reels and the TikTok feed. A video a friend sends you in messages still opens.

> Chặn YouTube Shorts, Reels trên Instagram, Facebook và bảng tin TikTok. Video bạn bè gửi trong tin nhắn vẫn mở được.

### Description (English)

```
Block YouTube Shorts, Instagram Reels, Facebook Reels and the TikTok For You feed without losing your messages. A video a friend sends you still opens.

Most blockers are all or nothing: the endless scroll stays, or what your friend sent breaks too. On Purpose takes away the scroll and keeps the conversation.

HOW IT WORKS
Short-form recommendations are hidden and closed off. A single clip opens only when you got to it on purpose: from a site's messages (DMs), or from a link someone sent you. Moving on to the next one is stopped, so one stays one.

SITE BY SITE
• YouTube: hides the Shorts shelves, tiles and tab, and removes the swipe feed. A Short opened from a link plays in the normal player, where there is nothing to swipe to.
• Instagram: closes the Reels page and tab, and collapses video posts on your home page to a single line. Photos and DMs are untouched.
• Facebook: hides the Reels shelf and those posts in your news feed, and closes their page. One opened from your messages or a link still plays.
• TikTok: closes the home page, For You, Explore, Following and Friends. Messages, search, profiles, LIVE and your account pages keep working.

WHEN YOU HIT A BLOCKED PAGE
You stay where you were and a short note tells you why. A full-page notice appears only if you opened that address directly.

TAKING A BREAK
One switch per site, and a "Pause for 15 minutes" button that lifts everything and puts it back by itself, so a break does not turn into two weeks.

PRIVACY
No data is collected or sent anywhere. There is no account, no server and no analytics. Your settings stay in your browser.

NOTES
• Works on the desktop websites, not in the phone apps.
• Some hiding relies on the sites being set to English.
• On Purpose is not affiliated with TikTok, YouTube, Instagram or Facebook.
```

### Description (Vietnamese)

Pick Vietnamese in the language list at the top of the Store listing tab
first. The list appears once a package with `_locales/vi` has been uploaded.

```
Chặn YouTube Shorts, Reels trên Instagram, Facebook và bảng tin For You của TikTok mà không mất tin nhắn. Video bạn bè gửi cho bạn vẫn mở được.

Nhiều tiện ích bắt bạn chọn một trong hai: để nguyên dòng lướt bất tận, hoặc mất luôn cả clip bạn mình gửi. On Purpose bỏ dòng lướt và giữ cuộc trò chuyện.

CÁCH HOẠT ĐỘNG
Các bảng tin video ngắn bị ẩn và khoá lại. Một clip chỉ mở khi bạn chủ động tìm đến: từ mục tin nhắn của trang, hoặc từ đường link người khác gửi. Lướt sang clip kế tiếp thì không được, nên xem một là một.

TRÊN TỪNG TRANG
• YouTube: ẩn các hàng, ô và thẻ Shorts, khoá luôn dòng lướt. Một Short mở từ link sẽ phát trong trình phát thường, không có gì để vuốt tiếp.
• Instagram: khoá mục và thẻ Reels, thu gọn bài đăng video trên trang chủ thành một dòng. Ảnh và tin nhắn giữ nguyên.
• Facebook: ẩn hàng Reels và những bài đó trong bảng tin, khoá luôn mục xem riêng. Clip mở từ tin nhắn hoặc link vẫn xem được.
• TikTok: khoá trang chủ, For You, Explore, Following và Friends. Tin nhắn, tìm kiếm, trang cá nhân, LIVE và trang tài khoản vẫn dùng được.

KHI GẶP TRANG BỊ CHẶN
Bạn ở nguyên chỗ đang xem, kèm một thông báo ngắn cho biết lý do. Màn hình đầy đủ chỉ hiện khi bạn mở thẳng trang đó.

TẠM NGHỈ
Mỗi trang một công tắc, thêm nút "Tạm dừng 15 phút" mở lại mọi thứ rồi tự khoá lại, để giờ nghỉ không kéo thành hai tuần.

QUYỀN RIÊNG TƯ
Không thu thập hay gửi dữ liệu đi đâu. Không tài khoản, không máy chủ, không phân tích. Cài đặt nằm trong trình duyệt của bạn.

LƯU Ý
• Chỉ hoạt động trên web ở máy tính, không phải app điện thoại.
• Một số phần ẩn giao diện cần trang web đặt tiếng Anh.
• On Purpose không liên kết với TikTok, YouTube, Instagram hay Facebook.
```

### Category

Productivity → Workflow & Planning (or "Well-being" if offered)

### Language

English (default) and Vietnamese. Screenshots and the promo tile are shared.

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
Saves the user's own settings on their device: which of the four sites are switched on, when a pause ends, when the extension was installed and whether the rating link was dismissed.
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
