# Ad Overlay Studio

**Windows desktop 1.0 REL · HTML 1.1.0**

A customizable Twitch ad marquee for OBS. Connect once, design your overlay, and let OBS handle the rest. Both editions have the same design and OBS functionality.

## Download

| Windows Desktop — 1.0 REL | Portable HTML — 1.1.0 |
| :--- | :--- |
| **Recommended** · Windows x64 installer | No installation required · Edge or Chrome |
| Native file management and automatic updates | Extract the ZIP and open `Setup.html` |
| **[⬇ Download Windows EXE](https://github.com/JamieeLee/Twitch-Ad-Overlay/releases/download/v1.1.0/Ad_Overlay_Studio_Setup_1.1.0.exe)** | **[⬇ Download HTML ZIP](https://github.com/JamieeLee/Twitch-Ad-Overlay/releases/download/v1.1.0/Ad_Overlay_Studio_v1.1.0.zip)** |

[Latest stable release](https://github.com/JamieeLee/Twitch-Ad-Overlay/releases/latest) · [Changelog](CHANGELOG.md) · [All releases / experimental PTR](https://github.com/JamieeLee/Twitch-Ad-Overlay/releases)

The stable release contains both editions. PTR is optional; only the newest complete PTR release is retained. Stable release history and all Git tags are preserved.

### Windows desktop edition

Install the Windows x64 EXE. Studio uses its own application profile; link your existing marquee once on first launch to migrate from the browser edition without changing its source or Twitch pairing. OBS keeps its own authorization. Settings are retained across desktop updates. The native bridge accesses HTML files and folders you select, plus its default Documents/Ad Overlay Studio folder.

The updater checks the selected channel at startup, but only downloads when you click **Download update**. Continue working while it downloads; click **Close & update** to install when ready. Stable installations default to Release; existing PTR users can switch the channel to Release and check for updates. The first public desktop release is displayed as **1.0 REL** and uses the internal package version 1.1.0 so it can update from the 1.1.0 PTR builds. Both editions are published together under GitHub tag v1.1.0. The installer is unsigned; Windows may display a security warning. GitHub HTTPS and updater hashes are used, not publisher identity.

The `nightly` branch is for artifact-only experimentation. The `dev` branch publishes consolidated PTR builds only after approval; see [Development workflow](DEVELOPMENT.md). Developer commands: `npm install`, `npm test`, `npm start`, `npm run dist` (Windows x64; Python 3 and Node 24).

**A customizable Twitch ad marquee for OBS. Designed by [Jamie Linux](https://www.twitch.tv/jamielinux).**

Show a scrolling message while Twitch ads play, then automatically return to a transparent overlay. Connect once, design your marquee, add it to OBS, and test it without interrupting your editor. No background application or browser dock is required during normal use.

[Download the latest release](https://github.com/JamieeLee/Twitch-Ad-Overlay/releases/latest) · [Support the project](https://streamlabs.com/JamieLinux/tip) · [Changelog](CHANGELOG.md)

## Quick start

For desktop, launch Ad Overlay Studio from the Start menu. For HTML, extract the entire release ZIP into a permanent folder and open **Setup.html** in Edge or Chrome. Keep the CSS and JS folders beside it. You can design, save, install and test before connecting Twitch. Only automatic real-ad detection needs Twitch authorization. Use the three workspaces as needed:

### 1. Connect

- **Returning users:** Click **Import existing marquee** and select your existing private HTML. Studio remembers the filename and approved location and selects the appropriate file picker automatically. Do not create another pairing just to change your design.
- **Save without Twitch:** Click **Create & save marquee** from the toolbar or Add to OBS. Desktop saves to its default Documents folder; the HTML edition requests folder permission. Then add it to OBS and run WebSocket tests. Connect Twitch later without replacing your OBS source.
- **When ready for automatic ad detection:** Register a public application in the [Twitch Developer Console](https://dev.twitch.tv/console/apps) (2FA required). Choose Public as the client type; if a redirect is required, add `https://localhost`. Copy its Client ID. No client secret is needed.
- Enter the Client ID and choose **Connect Twitch & create marquee**. Desktop generates and links `Twitch Ad Marquee.html` in Documents / Ad Overlay Studio automatically; the HTML edition asks for permission to its folder once, then creates the file there. No import or separate Save As is needed. If a file with that name already exists, Studio refuses to overwrite it and offers existing-file recovery or a different folder.
- In OBS, enable **Tools → WebSocket Server Settings**, enable authentication, and enter the OBS computer's private IPv4 address, port (normally 4455), and password in Studio. Check the connection. Use `127.0.0.1` on the same PC; for a two-PC setup use the streaming PC's address. Studio can remember the connection settings and optionally the password locally. OBS WebSocket is required for remote testing, but not normal Twitch ad detection.

### 2. Design

Choose one of 16 presets or build your own look. Adjust font, size, color, animated effects, outline, glow, shadow, extrusion, background dimming, custom CSS, and seconds per pass. The latter is the actual time for a full crossing, not an approximate speed. Toggle message extras to show remaining time, total duration, or channel name. Import and export themes without sharing pairing information.

Click **Save changes** to write to the linked HTML. Auto-save is optional. Finish offers save/discard for unsaved changes. Browser permissions may need to be restored when reopening Studio.

### 3. Add to OBS

Drag **Twitch Ad Marquee** into the OBS Sources panel. Studio supplies the requested source name using OBS's drag-and-drop parameters. If the browser or OBS does not accept the drag, add a Browser Source manually, name it **Twitch Ad Marquee**, enable Local file, and select the saved marquee. Set width and height to the OBS base canvas (e.g. 1920 × 1080).

Keep **Shutdown source when not visible** and **Refresh browser when scene becomes active** off. Disable any OBS Scroll filter; Studio handles the motion itself. Use **Add Existing** in other scenes so the same source stays active and receives Twitch ad events.

When OBS displays the waiting-for-approval message, approve the code at [twitch.tv/activate](https://www.twitch.tv/activate) using the broadcaster account. Studio requests `channel:read:ads`. Wait for the connection message in OBS. A transparent source between ads is normal. Close Studio once connected.

### Testing within Design

Use the OBS test controls below the live preview without leaving Design. Endless tests use a renewable lease and stop automatically if Studio closes or loses its connection; real ads take priority. Live design changes are temporary until saved. Existing sources must be saved and refreshed in OBS once to receive the updated runtime. Placement, scroll direction and padding are saved in the marquee and theme.

Use the WebSocket test controls to play a 10-second, 60-second, or full-pass test using your current editor settings. The preset showcase cycles through all 16 styles. Stop ends the test; real ads take priority. An optional local pop-out preview is a sanity check, not a substitute for OBS testing. Test while offline because the ticker is visible on stream.

## Updating and reauthorizing

Back up your existing private HTML. Extract the new release over the Studio files (or into a new folder), retaining the complete folder structure. Link the original marquee if it is not restored automatically. Save once to upgrade the runtime without changing its pairing ID or filename. Refresh the existing browser source in OBS. The refresh button can locate a matching source through WebSocket.

If Twitch authorization expires or is revoked, choose **Create a new pairing**, save it in place, and refresh the existing source before approving the code. Studio attempts the refresh when possible and reports when a manual refresh is required. There is no need to add a second OBS source. A remembered pairing is not a live authorization check; OBS manages the tokens.

## Two-PC streaming and troubleshooting

Keep the private HTML in a private synced folder (such as OneDrive) and wait for synchronization before refreshing on the streaming PC. Pair on the PC running OBS. Twitch tokens remain in its browser storage. A local file path on the gaming PC might differ from the streaming PC; manually select the correct local file on the OBS PC when needed.

If the WebSocket connection works locally but not across PCs, check the streaming PC's IP, port and password. From the gaming PC run `Test-NetConnection -ComputerName <OBS-IP> -Port 4455` in PowerShell. If blocked, create an inbound firewall rule on the OBS PC for TCP 4455, scoped to the gaming PC's IP and Private network profile. Keep authentication and the firewall enabled; never forward the WebSocket port on your router.

| Symptom | What to check |
| --- | --- |
| Blank overlay between ads | Normal. Use Test in OBS to check the design. |
| Marquee restarts on scene changes | Reuse the same source, keep it loaded, and disable automatic scene refresh. A source that was unloaded during an ad may miss the event. |
| Text wipes or wraps | Disable the OBS Scroll filter and remove old custom marquee CSS. |
| Studio cannot reopen a file | Grant access again or link the original private HTML. Browsers cannot silently scan your disk. |
| Drag does not work | Try Edge/Chrome and run OBS normally, not as Administrator; use the manual local-file method if needed. |
| Edits do not appear | Save to the exact file OBS uses, allow sync to complete, then refresh the source. |

## Privacy and development

Never share your generated private HTML, pairing codes, tokens, WebSocket password, or personal configuration. Revoke Twitch access from [Connections](https://www.twitch.tv/settings/connections). Only the public Studio files are distributed.

The editor uses separate CSS and JavaScript modules. `src/` contains the OBS template and runtime; `python tools/build.py` regenerates the self-contained source bundle. Run `node tests/editor.cjs` and `node tests/runtime.cjs` for simulated regression tests. Live Twitch, OBS drag-and-drop and browser file permissions still require real-machine validation. `python tools/package.py` builds the release ZIP. GitHub Actions tests and packages version changes for Releases.

MIT licensed. Designed by Jamie Linux.
