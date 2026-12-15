# Changelog

All public release changes are recorded here. Earlier 2.x labels were development iterations; the modular Studio starts at v1.0.

## 1.0.1 — 2026-12-15

- Create, design, save, install and test a marquee without connecting Twitch.
- Automatically generate and link the first marquee; no existing HTML required.
- Consolidate existing-file migration into one import button, with automatic file recovery and conditional path correction.
- Connect Twitch later to the same saved source, preserving its filename and design.
- Keep unpaired sources transparent between tests, without requesting Twitch authorization or opening EventSub connections.
- Add regression coverage for first-time setup, import, offline saving, and connecting an existing unpaired source.
- Clarify the quick-start guide. This is an HTML-only maintenance release; desktop development remains on the PTR branch.

## 1.0 — 2026-12-15

- Redesigned the editor into Connect, Design, Add to OBS, and Test in OBS workspaces.
- Added remembered source files and folders, custom filename recovery, in-place saving, optional auto-save, and unsaved-change protection.
- Preserve existing Twitch pairing during upgrades; reauthorize in place and refresh matching OBS sources when possible.
- Added a drag-and-drop installation control with the requested OBS source name **Ad Overlay Studio**; retain the manual local-file fallback.
- Added persistent OBS WebSocket settings, OBS-first tests, full-pass playback, and a separate local pop-out preview.
- Retain ad deadlines and scrolling position during source recovery; honor the configured pass speed.
- Improved preset readability, molten effects, and message-variable toggles; added custom CSS and theme import/export.
- Split the editor, effects, presets and runtime into maintainable modules; generated OBS source remains self-contained.
- Cleaned up the title, attribution and documentation; added release packaging and regression checks.
