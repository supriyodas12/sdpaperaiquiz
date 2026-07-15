---
name: EAS CLI is forbidden and can destroy the monorepo root
description: Why eas.json/EAS build must never be run or created for Expo artifacts, and what it breaks when it happens anyway.
---

Replit's Expo support does not include running EAS CLI (`eas build`, `eas init`,
`eas submit`, `eas update`) or creating `eas.json`. iOS publishing goes through
Replit's own "Expo Launch" flow; Android/Google Play publishing is not
supported by Replit at all (user must build/submit manually outside Replit).

**Why:** Observed a real incident where an EAS-related command was run at the
monorepo **root** (not inside the Expo artifact directory). It deleted the
root `package.json`, `pnpm-lock.yaml`, and `eas.json`, and replaced them with
a standalone Expo `app.json` + `.easworkspace` file at the root — breaking the
entire pnpm workspace (every artifact), not just the mobile app. The instructing
skill (`expo`) explicitly forbids suggesting or running any EAS CLI command for
this reason.

**How to apply:** If a workflow suddenly fails with module-resolution errors
across the monorepo, or `git status` shows the root `package.json`/
`pnpm-lock.yaml` deleted alongside a stray root-level `app.json`, suspect an
EAS/`create-expo-app`-style command was run at the wrong directory level.
Recover with `git checkout HEAD -- package.json pnpm-lock.yaml eas.json` (or
recreate any file with no prior commit), delete the stray root Expo files,
then `pnpm install` and restart the affected workflow(s). Never re-run EAS
commands to "fix" it — redirect the user to Replit's Expo Launch (iOS) or
manual EAS usage outside Replit (Android).
