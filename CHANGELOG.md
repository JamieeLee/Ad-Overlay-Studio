# Changelog

Features, improvements and fixes by version, newest first.

## Unreleased

- Add installed Windows font selection and custom font-family names.
- Bundle Coiny with its open font license and embed it in OBS overlays.
- Redesign Bubblegum with individually tilted, gently bouncing cartoon glyphs; an actual O inflates, pops and reforms at randomized intervals.

### Distribution
- Transition to Windows desktop-only editor distribution with built-in updates.
- Add migration guidance for standalone HTML editor users; retain existing OBS HTML overlays and pairing imports.

### Added
- Stationary overlays, nine screen positions, mirrored placements and vertical display options.
- Configurable entrance and exit transitions with synchronized or independent settings.
- Distinct molten, toxic sludge, arcade, liquid chrome, carbon fiber, bubblegum, ocean, frost and neon material effects.
- Desktop keyboard shortcuts for zooming in, out and resetting zoom.
- Periodic desktop update checks while Studio is open.
- Exit confirmation for both Finish editing and the native window close button.
- Performance preferences for Studio-only hardware acceleration, safe restart and graphics diagnostics.
- Experimental ANGLE backend selection (Vulkan and Direct3D 11-on-12), explicit Direct3D 11 compatibility mode, software mode and startup recovery.
- Hardware-aware Automatic graphics selection: prefer ANGLE Vulkan for a single detected NVIDIA GeForce RTX 40/50-series adapter on Windows, with persistent startup fallback and diagnostics.

### Changed
- Add native desktop menus, independent canvas zoom and pan, persistent interface and window preferences, and tabbed inspector and setup pages.
- Combine Preferences and Updates with a subtle update-available glow and direct navigation to the Updates tab.
- Consolidate Add to OBS into Connect and show manual installation instructions by default.
- Rebuild compact preview and OBS test strips; show connection information only in the bottom status bar with address and port in its hover tip.
- Remove swatch decoration from material names and compact the palette further.
- Align inspector labels, dropdowns and numeric fields; replace routine guidance with hover tips while keeping validation errors visible.
- Use explicit Hide inspector and Show inspector controls at the upper right of the editing workspace.
- Keep the project status concise with the linked filename in its hover tip.
- Show bundled What’s changed notes in Updates, including recent successful Nightly build history.
- Move OBS test guidance into the Live sync hover tip.
- Start an endless live OBS preview when Live sync is enabled; disabling it or pressing Stop ends the session without launching a test at startup.
- Mirror the OBS Showcase material sequence in the Studio canvas without modifying the saved design.
- Restore edge-to-edge adaptive canvas Fit; add precise zoom steps, a percentage field, slider and optional exact 16:9 fit.
- Distinguish OBS WebSocket disconnections from rejected test requests, and restore the compact Studio wordmark in Preferences.
- Unify Release, PTR and advanced Nightly under one Windows application identity with selectable channels, explicit rollback warnings and optional GitHub CLI setup.
- Require a linked marquee for OBS testing, preserve the original test target when stopping, and validate release installer names and update manifest versions against the selected channel.
- Require successful final update validation before closing Studio, discard withdrawn staged releases, and guard channel changes during installation or restart.
- Hide the manual Check for updates button once an installer is ready, while retaining automatic update checks and final validation.
- Add an optional fullscreen clock in the status bar, using local time and date.
- Replace Connect and Add to OBS floating cards with a desktop sidebar and aligned workspace.
- Automatically check the configured OBS WebSocket connection at startup and periodically while Studio is open, without interfering with active tests.
- Show explicit Twitch pairing/authorization states rather than an empty Approval page; do not infer verified authorization from saved pairing data.
- Compact material swatches, center labels, hide unnecessary pagination, and simplify canvas and OBS test toolbars with themed hover tips.
- Trim the branded update progress window to its essential controls, hiding wizard navigation during updates.
- Restore the original Studio wordmark in Preferences and the exit confirmation, and simplify the application icon to a matching A/S mark.
- Replace the update-only wizard header and title bar with a compact borderless A/S icon and native installation progress bar.
- Show branded native Windows installation progress in Studio’s dark, mint-accented palette and automatically relaunch Studio after in-app updates without the installation wizard.
- Group common inspector controls into a responsive overview, use spare dock space for named material swatches, and unify readable button states.
- Replace the page-style desktop editor with a docked canvas, compact inspector, material swatches and project status bar.
- Improved the responsive live preview without stretching text.
- Redesigned the Design workspace with a contextual typography toolbar and properties inspector.
- Improved button styling, active preview indicators and save/discard states.

### Fixed
- Refresh staged updates when newer eligible builds appear, including before installation; remove superseded Nightly installer cache files and retry locked-file cleanup on later checks.
- Preserve the latest live OBS design changes when update requests overlap.
- Detect outdated exported OBS renderers and refresh matching local sources when the saved renderer changes.
- Keep mirrored overlay rendering consistent between Studio and OBS.
- Show active OBS test states and prevent accidental loss of unsaved edits on exit.

## 1.1.0 — Desktop 1.0 REL / HTML 1.1.0 — 2026-12-15

### Added
- Windows desktop edition with installer, application window and shortcuts.
- Desktop update notifications, download progress and in-place installation.
- Release and Development (PTR) update channels.
- Offline What's New dialog accessible from the version number.
- Automatic creation and linking of new marquee files.
- Support for designing and testing overlays before Twitch authorization.
- Marquee placement, direction, edge padding, live OBS design updates and endless tests.

### Changed
- Consolidated navigation into Connect, Design and Add to OBS.
- Integrated OBS testing into the Design workspace.
- Improved desktop button styling, responsive layout and update controls.
- Simplified existing marquee import and file recovery.
- Standardized the default OBS source name to Twitch Ad Marquee.
- Collapsed pending authorization instructions while retaining access to approval.

### Fixed
- Preserved channel name capitalization across Studio, previews and OBS.
- Preserved existing Twitch pairing when importing marquee files.
- Preserved custom OBS source names and saved filenames during source naming correction.

## 1.0.1 — 2026-12-15 (HTML)

### Added
- Create, save, install and test overlays without Twitch authorization.
- Automatic first-time marquee creation and existing-file import.
- Connect Twitch to an existing unpaired source without replacing it.

### Fixed
- Keep unpaired overlays transparent between tests without requesting authorization or connecting to EventSub.
- Preserve filenames and designs when connecting Twitch later.

## 1.0 — 2026-12-15

### Added
- Dedicated Connect, Design, Add to OBS and Test in OBS workspaces.
- Remembered source files and folders, in-place saving, auto-save and unsaved-change protection.
- Drag-and-drop OBS installation with manual Browser Source fallback.
- Persistent OBS WebSocket settings, timed tests, full-pass testing and pop-out previews.
- Custom CSS, theme import/export and message-variable controls.

### Changed
- Improved preset readability and molten effects.
- Improved editor layout and modularized the overlay runtime.

### Fixed
- Preserve Twitch pairing during upgrades and support reauthorization in place.
- Retain ad deadlines and scroll position during source recovery.
- Honor configured full-pass duration.
