# EarnReferIndia Panel Source Snapshot — 2026-12-05

The exact HTML and embedded JavaScript were fetched from the currently deployed Vercel panel URLs (HTTP 200) and committed to the existing working branch. These are preserved deployment snapshots, not newly authored replacements.

## Files committed
| Panel | HTML snapshot | Extracted JavaScript |
|---|---|---|
| Owner | `panels/owner/index.html` | `panels/owner/app.mjs` |
| Customer | `panels/customer/index.html` | `panels/customer/app.js` |
| Worker | `panels/worker/index.html` | `panels/worker/app.js` |

## Capture details
- Owner HTML: 17,620 characters; extracted module JavaScript: 11,294 characters.
- Customer HTML: 11,873 characters; extracted inline JavaScript: 8,263 characters.
- Worker HTML: 8,549 characters; extracted inline JavaScript: 5,270 characters.
- All three source responses returned HTTP 200 from their existing Vercel project URLs.
- Existing deployed source trees were single-file HTML deployments. This commit preserves each complete current HTML response and additionally extracts its inline JavaScript into a separately readable source file.
- External Supabase JS CDN imports remain external dependencies as in the live snapshot. No keys/tokens were added beyond the existing public Supabase publishable client key already embedded in the deployed frontend.

## Important source handling
- Keep the HTML snapshots unchanged as the rollback/reference baseline.
- Extracted JS files are mirrors for review/editing; they are not yet wired as external script references from the HTML.
- Before changing the live UI, refactor/test the source in a preview branch/deployment, preserve existing behavior, and run authentication, role-isolation, and data-persistence tests.
- No production deployment, database mutation, user deletion, secret change, or public Telegram posting was performed by this snapshot operation.
