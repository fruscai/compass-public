# Contributing to Compass

Run the same checks as the repository workflow. The app is served from the tracked `compass/dist` directory. Use a disposable browser profile to test reloads and describe which entries persisted. Never attach journal photos or storage exports.

From the repository root, run the following check in a POSIX shell.

```sh
cd compass && node --check dist/app.js && node verify.cjs && node verify-recovery.cjs
```

## What to include in a change

For storage changes, check a normal save, an interrupted save and a subsequent reload. State which entry survived and whether the vault was locked.

Include the revision you tested and the first failing step. See [setup and troubleshooting](README.md) and [security guidance](SECURITY.md).
