# Compass

[Contributing](CONTRIBUTING.md) · [Security and privacy](SECURITY.md) · [Source history](https://github.com/fruscai/compass-public/commits/main/)

Private daily check-ins, values, guided exercises, weekly habits and a separate journal with page photos.

## Current state

Entries are encrypted in this browser and saved to IndexedDB. The current source has no automatic cloud sync and no connection to another recovery app. Each browser has a separate vault. Use one editing tab at a time. If another tab writes first, Compass refuses to overwrite its changes. Reload to open the latest vault. Begin with sample entries. Encrypted backup export and restore are available; browser restore still needs a completed manual test.

The requested reminder page with personal pictures is pending. The existing sobriety counter, estimated savings and reasons field are included. The hosted demo is owner-only and is not part of this public checkout. Repository pushes alone do not deploy the app.

## Run locally

Requirements: Node.js 22 or later for the checks, and Python 3 for the local server. The static app needs no dependency installation or build.

```sh
git clone https://github.com/fruscai/compass-public.git
cd compass-public/compass
node --check dist/app.js
node verify.cjs
node verify-recovery.cjs
python3 -m http.server 18769 --bind localhost --directory dist
```

Open http://localhost:18769 in a browser. Use sample entries while testing. Local preview has no hosted sign-in boundary; the passphrase encrypts the browser vault. On the hosted website, access control must be verified separately.

Keep the vault passphrase and an encrypted backup. Clearing browser data removes the local vault. There is no passphrase recovery in this version.

## Phone trial

Use an access-controlled deployment you own and verify access separately before entering any real data. Add that website to the Home Screen before entering sample data, then use that icon consistently. On iPhone, use Safari’s Share menu, Add to Home Screen, Open as Web App, then Add. On Android Chrome, use the browser menu’s install or shortcut action.

Create a vault passphrase, fill in or skip the five-item values hierarchy, and open Today. Set the sobriety start date and optional daily spending amount and currency. Try a sample morning check-in, one journal entry and one habit. Reload, unlock and confirm the sample entries remain. Export an encrypted backup from Settings. Keep testing in one tab on one phone; automatic sync is absent.

## Records

- BRIEF.md: requested milestone and constraints.
- RELEASE_NOTES.md: public release-candidate scope.
- `compass/dist/`: static application files.
- `compass/verify.cjs` and `compass/verify-recovery.cjs`: local checks.
- `.github/workflows/check.yml`: repository checks.

Private operational records, generated captures and deployment output are not included in this public snapshot.

## Next work

Test the baseline in daily use before adding integrations. Complete the reminder page and its independent review in a later bounded task. Cross-device synchronization is proposed and unbuilt. A shortcut to the existing community in another app requires a verified supported link; no account or community integration is implemented.

## Checking a saved journal entry

[The browser app](compass/dist/app.js) opens IndexedDB and manages the vault. [The baseline checks](compass/verify.cjs) and [recovery checks](compass/verify-recovery.cjs) cover different paths. The files in [dist](compass/dist) are the served application.

Run the two verification scripts from the `compass` directory with Node.js 22 or later. For a manual check, use the local server in the setup instructions and create an empty test vault. Enter one fictional journal item, reload, unlock and compare it with the original.

**Troubleshooting.** If an existing vault appears absent, confirm the original browser profile and origin before creating a replacement. A rejected save and a successful reload are separate checks. Repeat the recovery script if a save changes what appears after reload.

## Source status

**December 26, 2026.** The baseline and recovery scripts passed against the served source. A phone trial with actual browser storage remains separate.

No GitHub release was published as of this check. See [release notes](RELEASE_NOTES.md) for the project history.
