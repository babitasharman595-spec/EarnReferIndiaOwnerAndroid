# EarnReferIndia — Customer & Worker Registration to Telegram Onboarding

**Status:** Implementation blueprint, not yet a live Google Form or completed end-to-end integration.  
**Scope:** India-based EarnReferIndia customers and workers only. Customer and Worker records must remain separate.

## 1. User journey

1. A person opens the official Google Form and chooses **Customer** or **Worker**.
2. The form collects the minimum registration information and the person's Telegram username (including the @ handle). A mobile number is collected for contact/OTP only if the approved form design requires it.
3. On submission, the response is written to the linked Google Sheet. The record starts as **Pending Review**; it is not treated as approved or active.
4. The system creates a unique Member ID and keeps the record in the matching Customer or Worker register.
5. The applicant opens the official EarnReferIndia bot in Telegram and taps **Start** or sends `/start`. A Telegram bot cannot start a private chat with a person who has never opened it.
6. The bot asks the applicant to enter the Member ID issued after the form submission. The bot links the Telegram chat/user ID and username to that pending application. Username alone is not a reliable unique identity.
7. The Owner Panel shows a new pending registration with type, Member ID, submitted time, Telegram-link status and approval status. The Owner receives an alert through the configured Telegram Owner channel when the notification route is live.
8. The Owner reviews the application and approves or rejects it. No automatic approval.
9. After approval, the bot sends the correct Customer or Worker welcome message, instructions and their panel entry link. Before approval, show only a pending acknowledgement.
10. The applicant signs into the relevant panel using the panel's configured authentication method. Telegram linking is an identity/notification link; it does not replace panel authentication unless a separate Telegram-login feature is explicitly implemented and tested.

## 2. Form design

Create a standalone Google Form first (not embedded inside the Owner Panel).

Required fields:
- Applicant type: Customer / Worker (use separate sections or branching).
- Full name.
- State and city/district in India.
- Telegram username (@handle).
- Mobile number only if required for contact or the panel's OTP login.
- Referral code / referring Member ID (optional).
- Consent to be contacted about this registration and to the applicable privacy notice.

Worker-only section:
- Work availability / preferred daily time slot.
- Skills or preferred work category.
- Confirmation that work is flexible and incentive/commission-based, with applicable terms shown before acceptance.

Customer-only section:
- Service/product interest or requirement.
- City/service area.
- Referral code (optional).

Do not collect passwords, Telegram login codes, OTPs, recovery codes, or bot tokens in the form.

## 3. Registration statuses

Use these explicit states:
- Form Received
- Member ID Issued
- Telegram Not Linked
- Telegram Linked
- Pending Owner Review
- Approved
- Rejected
- Welcome Sent
- Active
- Inactive / Withdrawn

A form submission alone must never set a person to Approved, Welcome Sent, or Active.

## 4. Owner Panel view

Show separate Customer and Worker queues and counts. Each row should show:
- Member ID
- Name and applicant type
- City/state
- Telegram username and linked/unlinked indicator
- Form submission timestamp
- Referral code, if supplied
- Current status
- Owner decision and decision timestamp

Owner actions: view details, approve, reject with reason, mark inactive, and resend the appropriate welcome message. Keep an audit entry for every status change. A deleted record must not reappear in normal lists, search, dashboard or approval queues.

## 5. Telegram bot behaviour

- `/start`: explain the process and ask for the Member ID.
- Member ID submission: link the Telegram chat/user to the pending application; respond with a pending-review acknowledgement.
- If Member ID is unknown or already linked to a different Telegram account: show a support route; do not silently attach it.
- On Owner approval: send the correct role-specific welcome message and relevant panel link.
- On rejection: send a neutral status message and support route; do not expose internal notes.
- Do not send marketing broadcasts to applicants who have not consented.
- Test channel posts must be clearly labelled as tests and must not be confused with applicant welcome messages.

## 6. Owner alerts and channel separation

Send registration alerts to the designated Owner operations channel/bot only after the Telegram delivery route is configured and tested. Keep customer and worker records separate. Keep Dating App channels outside the EarnReferIndia routing. Do not broadcast personal registration details to public channels.

## 7. Current verified setup vs pending work

Verified in the project work:
- Auto-post default in `integrations/telegram/channels.json` was set to `true`.
- Owner, Customer and Worker web entry pages previously returned HTTP 200 for their login pages.
- The Telegram Bot Webhook Vercel project returned HTTP 200 health output.

Still not verified / not completed:
- No live Google Form URL or response Sheet has been created/confirmed in this project record.
- No end-to-end Member ID issuance and Telegram account-link test has been completed.
- Owner Preview `/api/telegram-relay` returned HTTP 404; the Bot Webhook health response is not proof that outbound channel posting works.
- No real Telegram test message has been confirmed received.
- Owner approval notifications, role-specific welcome messages and panel authentication must be tested end-to-end.

## 8. Go-live acceptance checklist

- [ ] Standalone Google Form created and linked to its response Sheet.
- [ ] Customer and Worker submissions route to separate registers.
- [ ] Unique Member ID issued once per valid submission.
- [ ] Bot `/start` + Member ID linking works.
- [ ] Owner sees new pending applications and receives an alert.
- [ ] Owner approval/rejection changes the correct record only.
- [ ] Welcome message is sent only after approval and matches the role.
- [ ] Customer and Worker panel sign-in works.
- [ ] Duplicate submissions and already-linked Telegram accounts are handled.
- [ ] Test messages received in intended channels; verified messages can then be pinned.
