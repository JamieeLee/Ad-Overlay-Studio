# Ad Overlay Studio

**A customizable Twitch ad marquee for OBS. Designed by [Jamie Linux](https://www.twitch.tv/jamielinux).**

Show a scrolling message while Twitch ads play, then automatically return to a transparent overlay. Connect once, design your marquee, add it to OBS, and test it without interrupting your editor. No background application or browser dock is required during normal use.

[Download the latest release](https://github.com/JamieeLee/Twitch-Ad-Overlay/releases/latest) · [Support the project](https://streamlabs.com/JamieLinux/tip) · [Changelog](CHANGELOG.md)

## Quick start

Download the latest HTML release ZIP and extract it into a permanent folder. Open **Setup.html** in Edge or Chrome. Keep the CSS and JS folders beside it.

**No Twitch connection is required to create, design, save, install or test your marquee.** Twitch authorization is only needed for automatic ad detection.

### 1. Create or import your marquee

- **New users:** Open Design, customize your marquee, and click **Create & save marquee** (also available in Add to OBS). Select the folder containing Setup.html when the browser requests access, and confirm its location. Studio generates and links `Twitch Ad Marquee.html` for you. Do not import a file on a fresh installation.
- **Returning users:** Studio attempts to restore your previously linked marquee automatically. If needed, click **Import existing marquee** and select the HTML OBS already uses. Your design, filename and pairing stay intact.
- If your browser cannot link files, Studio can download the generated HTML. Save it in a permanent folder, then use the import button to establish its location. Manual path entry appears only when Studio cannot infer the absolute path.

### Connect Twitch (optional until you want automatic ads)

- Register a public application in the [Twitch Developer Console](https://dev.twitch.tv/console/apps) (2FA required). Choose Public as the client type; if a redirect is required, add `https://localhost`. Copy its Client ID. No client secret is needed.
- Enter the Client ID in Connect, and choose **Connect Twitch** (or **Connect Twitch & create marquee** if you have not saved one yet). Studio creates a new marquee or updates your existing file in place. Add the file to OBS or refresh the existing source, then approve the code on Twitch. No second OBS source is needed.
- In OBS, enable **Tools → WebSocket Server Settings** and authentication. Enter the OBS computer's private IPv4 address, port (normally 4455), and password in Studio. Use `127.0.0.1` on the same PC. Check the connection. Studio can remember settings and optionally the password locally. WebSocket is required for OBS testing, but not normal automatic ad detection.

### 2. Design

Choose one of 16 presets or build your own look. Adjust font, size, color, animated effects, outline, glow, shadow, extrusion, background dimming, custom CSS, and seconds per pass. The latter is the actual time for a full crossing, not an approximate speed. Toggle message extras to show remaining time, total duration, or channel name. Import and export themes without sharing pairing information.

Click **Create & save marquee** to create your first file, or **Save changes** to update an existing one. Auto-save is optional. Finish offers save/discard for unsaved changes. Browser permissions may need to be restored when reopening Studio.

### 3. Add to OBS

Drag **Ad Overlay Studio** into the OBS Sources panel. Studio supplies the requested source name using OBS's drag-and-drop parameters. If the browser or OBS does not accept the drag, add a Browser Source manually, name it **Ad Overlay Studio**, enable Local file, and select the saved marquee. Set width and height to the OBS base canvas (e.g. 1920 × 1080).

Keep **Shutdown source when not visible** and **Refresh browser when scene becomes active** off. Disable any OBS Scroll filter; Studio handles the motion itself. Use **Add Existing** in other scenes so the same source stays active and receives Twitch ad events.

If you are connecting Twitch and OBS displays the waiting-for-approval message, approve the code at [twitch.tv/activate](https://www.twitch.tv/activate) using the broadcaster account. Studio requests `channel:read:ads`. Wait for the connection message in OBS. A transparent source between ads is normal. Close Studio once connected.

### 4. Test in OBS

Use the WebSocket test controls to play a 10-second, 60-second, or full-pass test using your current editor settings. The preset showcase cycles through all 16 styles. Stop ends the test; real ads take priority. An optional local pop-out preview is a sanity check, not a substitute for OBS testing. Test while offline because the ticker is visible on stream.

## Updating and reauthorizing

Back up your existing private HTML. Extract the new release over the Studio files (or into a new folder), retaining the complete folder structure. Use **Import existing marquee** if the original marquee is not restored automatically. Save once to upgrade the runtime without changing its pairing ID or filename. Refresh the existing browser source in OBS. The refresh button can locate a matching source through WebSocket.

If Twitch authorization expires or is revoked, choose **Reconnect Twitch / change account**, save it in place, and refresh the existing source before approving the code. Studio attempts the refresh when possible and reports when a manual refresh is required. There is no need to add a second OBS source. A remembered pairing is not a live authorization check; OBS manages the tokens.

## Two-PC streaming and troubleshooting

Keep the private HTML in a private synced folder (such as OneDrive) and wait for synchronization before refreshing on the streaming PC. Pair on the PC running OBS. Twitch tokens remain in its browser storage. A local file path on the gaming PC might differ from the streaming PC; manually select the correct local file on the OBS PC when needed.

If the WebSocket connection works locally but not across PCs, check the streaming PC's IP, port and password. From the gaming PC run `Test-NetConnection -ComputerName <OBS-IP> -Port 4455` in PowerShell. If blocked, create an inbound firewall rule on the OBS PC for TCP 4455, scoped to the gaming PC's IP and Private network profile. Keep authentication and the firewall enabled; never forward the WebSocket port on your router.

| Symptom | What to check |
| --- | --- |
| Blank overlay between ads or before Twitch connection | Normal. Use Test in OBS to check the design. |
| Marquee restarts on scene changes | Reuse the same source, keep it loaded, and disable automatic scene refresh. A source that was unloaded during an ad may miss the event. |
| Text wipes or wraps | Disable the OBS Scroll filter and remove old custom marquee CSS. |
| Studio cannot reopen a file | Use **Import existing marquee** to grant access again or select the original private HTML. Browsers cannot silently scan your disk. |
| Drag does not work | Try Edge/Chrome and run OBS normally, not as Administrator; use the manual local-file method if needed. |
| Edits do not appear | Save to the exact file OBS uses, allow sync to complete, then refresh the source. |

## Privacy and development

Never share your generated private HTML, pairing codes, tokens, WebSocket password, or personal configuration. Revoke Twitch access from [Connections](https://www.twitch.tv/settings/connections). Only the public Studio files are distributed.

The editor uses separate CSS and JavaScript modules. `src/` contains the OBS template and runtime; `python tools/build.py` regenerates the self-contained source bundle. Run `node tests/editor.cjs` and `node tests/runtime.cjs` for simulated regression tests. Live Twitch, OBS drag-and-drop and browser file permissions still require real-machine validation. `python tools/package.py` builds the release ZIP. GitHub Actions tests and packages version changes for Releases.

MIT licensed. Designed by Jamie Linux.
