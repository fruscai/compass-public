# Compass

Private daily check-ins, values, guided exercises, weekly habits and a separate journal with page photos.

## Current state

Entries are encrypted in this browser and saved to IndexedDB. The current source has no automatic cloud sync and no connection to another recovery app. Each browser has a separate vault. Use one editing tab at a time. If another tab writes first, Compass refuses to overwrite its changes. Reload to open the latest vault. Begin with sample entries. Encrypted backup export and restore are available; browser restore still needs a completed manual test.

The requested reminder page with personal pictures is pending. The existing sobriety counter, estimated savings and reasons field are included. The tested baseline is published at https://compass-daily-values.afootbrine.chatgpt.site with existing owner-only access. Repository pushes alone do not update that website.

## Run locally

Requirements: Node.js 22 or later for the checks, and Python 3 for the local server. The static app needs no dependency installation or build.

```sh
cd compass
node --check dist/app.js
node verify.cjs
node verify-recovery.cjs
python3 -m http.server 18769 --bind localhost --directory dist
```

Open http://localhost:18769 in a browser. Use sample entries while testing. Local preview has no hosted sign-in boundary; the passphrase encrypts the browser vault. On the hosted website, access control must be verified separately.

Keep the vault passphrase and an encrypted backup. Clearing browser data removes the local vault. There is no passphrase recovery in this version.

## Phone trial

Open the private link on your phone and sign in with the same account that owns the site. Add the website to the Home Screen before entering data, then use that icon consistently. On iPhone, use Safari’s Share menu, Add to Home Screen, Open as Web App, then Add. On Android Chrome, use the browser menu’s install or shortcut action.

Create a vault passphrase, fill in or skip the five-item values hierarchy, and open Today. Set the sobriety start date and optional daily spending amount and currency. Try a sample morning check-in, one journal entry and one habit. Reload, unlock and confirm the sample entries remain. Export an encrypted backup from Settings. Keep testing in one tab on one phone; automatic sync is absent.

## Records

- BRIEF.md: requested milestone and constraints.
- TESTING.md: completed checks, evidence and remaining tests.
- NOTES.md and DECISIONS.md: redacted technical notes and accepted decisions.
- REVIEWS.md: redacted prompts, replies and incomplete review attempts.
- DISPATCHES.jsonl: redacted dispatch records, reported token counts and results.
- evidence/: sample-only browser evidence and captured check output.

The unredacted local records are excluded from version control. Published records replace machine paths, account identifiers and participant/provider names with stable labels. Missing replies and human dispositions are left missing.

## Next work

Test the baseline in daily use before adding integrations. Complete the reminder page and its independent review in a later bounded task. Cross-device synchronization is proposed and unbuilt. A shortcut to the existing community in another app requires a verified supported link; no account or community integration is implemented.
