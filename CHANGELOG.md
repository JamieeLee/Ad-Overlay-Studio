# Changelog

All public release changes are recorded here. Earlier 2.x labels were development iterations; the modular Studio starts at v1.0.

## 1.1.0 — Desktop 1.0 REL / HTML 1.1.0 — 2026-12-15

- Click the version number to open an offline What’s New dialog, with the installed version, changelog and a direct GitHub release link.

- Collapse pending authorization instructions 30 seconds after opening Twitch approval; retain a recovery link and the actual Twitch authorization window.
- Preserve channel display capitalization in editor, preview and OBS.
- Integrate OBS testing into Design and reduce navigation to three workspaces.
- Add marquee placement, direction and synchronized numeric/slider padding; support live design updates and endless OBS testing.

- Polish the desktop interface with tactile raised buttons, press feedback, and adaptive wide-screen workspaces; preserve the normal windowed layout and standalone HTML styling.

- Use Twitch Ad Marquee as the OBS display name; clean up filename-based local drops through WebSocket without modifying the saved file or existing custom source names.

- Add a standalone Windows desktop edition with a dedicated application window, custom icon and installer shortcuts.
- Check GitHub for newer desktop versions on launch; download only when requested and restart after installation.
- Separate update download from installation, show a real download progress bar, and close Studio before a silent in-place update.
- Replace the oversized desktop updater card with a compact, responsive status strip and an indeterminate installation indicator.
- Native file selection remembers the actual marquee path and preserves existing pairing data.
- First-time setup creates and links the private marquee automatically in both editions, with browser folder permission when required; existing-file linking is a migration option.
- Consolidate existing-file migration into one import button, with automatic picker selection and path correction only when needed.
- Allow designing, saving, adding to OBS and testing an unpaired marquee; connect Twitch later to the same source.
- Add selectable Release and Development (PTR) update channels and versioned PTR prereleases, separate from the stable release.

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
