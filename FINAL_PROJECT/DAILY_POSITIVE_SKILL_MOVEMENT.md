# Daily Positive Skill Movement — Telegram & EarnReferIndia
**Status:** Product requirement added to the final integration baseline.  
**Default timezone:** Asia/Kolkata (IST).  
**Activation:** Design and test first; live Telegram posting remains disabled until Owner approves the channel, schedule and test delivery.

## 1. Core message
**“AI से नौकरी का डरना नहीं, हुनर की नई उड़ान।  
खुद सीखो, बनाओ, कमाओ और दूसरों को सिखाओ।”**

This is an encouraging skill-building message, not a promise of employment or income. Keep the tone hopeful, practical, respectful and accessible to beginners. Avoid fear-based claims about AI replacing people.

## 2. Daily experience
Publish at most one main motivational skill card per day to the Owner-approved EarnReferIndia Telegram destination. The content should change every day:
- Daily headline or short positive thought.
- One small, practical AI/digital skill to learn.
- A 10–20 minute beginner-friendly action.
- A tiny example or practice task.
- A prompt to share the learning with another person.
- Optional reflection: “आज आपने क्या सीखा?”

Do not repeat the same lesson within a configurable cooldown window. Maintain a content history and allow the Owner to preview, edit, skip, pause or approve a post. Never auto-post user-generated personal data.

## 3. Visual colour rotation
Telegram text messages do not provide arbitrary per-message font-colour styling consistently across clients. Therefore:
- Use Telegram's normal bold/italic text formatting for the message.
- Generate a branded visual card/image with a changing background colour and readable high-contrast text.
- Rotate through a positive palette (for example: sunrise orange, sky blue, leaf green, violet, teal, warm yellow, rose), with accessible contrast and no flashing or rapid animation.
- Change the card palette once per day, not continuously during the day. Keep logo, typography, message hierarchy and layout consistent so the brand remains recognizable.
- Allow the Owner to select palette, disable a colour, preview the next card and pause rotation.
- Do not rely on colour alone; every card must remain understandable in grayscale and for colour-vision differences.

## 4. Schedule and timezone
- Default send window: 08:00 IST, configurable by Owner.
- Use Asia/Kolkata timezone, not device-local timezone.
- One daily send maximum per destination; use an idempotency key based on destination + local date + campaign ID to prevent duplicate posts.
- Respect Telegram rate limits, retry only bounded transient failures, and log delivery status without logging bot tokens.
- If delivery fails, record it and alert the Owner; do not send repeated public duplicates.
- Owner can pause, resume, change time or switch to manual approval mode.

## 5. Content safety and trust
- No guaranteed job, salary, commission or income claims.
- Do not pressure people to pay for training, buy tools or share personal information.
- Prefer free or low-cost learning tasks and clearly disclose when a tool requires a paid plan.
- Keep examples lawful, consent-based and privacy-safe.
- Encourage sharing skills voluntarily; never scrape contacts or auto-message group members.
- Any earning opportunity must be separately verified and reviewed by a human Owner before promotion.

## 6. Suggested daily content rotation
1. AI basics and safe prompting.
2. Writing, translation and communication.
3. Spreadsheet and data organization.
4. Design and simple content creation.
5. Research and fact-checking.
6. Customer support and professional communication.
7. Review, practice and teach-back.
Repeat with new beginner-friendly tasks, examples and difficulty levels. This is a content rotation guide, not a rigid promise of seven-day mastery.

## 7. Suggested Telegram card structure
Top: EarnReferIndia logo / “आज का हुनर”  
Centre: daily headline + one clear skill  
Below: “आज का 15 मिनट अभ्यास” + simple steps  
Footer: “सीखो • बनाओ • कमाओ • सिखाओ” and date  
Use a distinct daily background palette, consistent typography, readable font size and sufficient contrast.

## 8. Required implementation interfaces
- DailySkillContentProvider: returns approved content for a local date.
- DailyPaletteSelector: deterministic palette choice by local date, with Owner override.
- SkillCardRenderer: produces a static image card; no flashing animation.
- TelegramDailyPublisher: server-side only; disabled until Owner approval.
- DailyPublicationScheduler: timezone-aware, idempotent and pause/resume capable.
- PublicationAuditStore: records content ID, date, destination alias, approval, attempt count and delivery status; never store bot secrets in logs.
- Owner controls: preview, approve, edit, skip, pause/resume, schedule and palette settings.

## 9. Acceptance tests
- Same local date produces the same palette and no duplicate send.
- Next local date rotates to a different palette when possible.
- Owner override is respected.
- Scheduled time is correct at Asia/Kolkata even if server runs in UTC.
- Pause prevents posting; resume restores the configured schedule.
- No post is sent before explicit Owner activation and destination verification.
- Retry is bounded and idempotent.
- Text remains readable without colour.
- Content contains no guaranteed income/job claims and no personal data.
- Audit contains delivery metadata but no tokens or secrets.
