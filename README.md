# Twitch Ad Overlay for OBS

Show a scrolling **ADS IN PROGRESS** message during Twitch ad breaks. The message moves from right to left, then disappears when the break ends. You can change the wording, font, colors, shadow, outline and glow.

Once paired, the overlay runs inside OBS. You can close your browser. No background app, browser dock or OBS WebSocket connection is needed for normal use.

## Quick start

**Set this up while offline.** You’ll use two different files.

| File | Where it goes |
| --- | --- |
| `Setup.html` | Open in Edge or Chrome to design and pair your overlay. |
| `Twitch_Ad_Source.html` | Setup creates this private file for you. Load it in OBS. |

### 1. Download and preview

1. On GitHub, select **Code → Download ZIP**. Extract the ZIP and open **Setup.html** in your browser.
2. Pick a style or leave the default. Click **Browser preview 10s** to see the ticker move.
3. Close the preview with **Esc**. Keep the setup tab open.

### 2. Get your Twitch Client ID

Already have a public Twitch app? Reuse its Client ID and skip to step 3.

1. Sign in to the [Twitch Developer Console](https://dev.twitch.tv/console/apps). Twitch requires two-factor authentication to register an app.
2. Choose **Register Your Application**. Enter a unique name and select a suitable category, such as **Application Integration** if available.
3. Choose **Public** as the client type. If a redirect URL is required, enter `https://localhost` and click **Add**. Device pairing doesn’t use the redirect.
4. Create the app, open **Manage**, and copy the **Client ID**. You never need a client secret.

### 3. Add the source to OBS

1. In **Setup.html**, paste the Client ID. Optionally enter your channel login to catch approval from the wrong account.
2. Click **Request pairing code**, then **Save Twitch_Ad_Source.html**. Save it in a permanent folder. Leave the code visible in the setup tab.
3. In OBS, open the scene where you want the ticker. Under **Sources**, select **+ → Browser**. Name it *Twitch Ad Overlay*.
4. Check **Local file**, browse to **Twitch_Ad_Source.html**, and set the width and height to your base canvas size. For a 1080p canvas, use 1920 × 1080.
5. Leave **Shutdown source when not visible** unchecked. Click **OK** and keep the source visible while you pair.

**Leave the OBS Scroll filter off.** The overlay already scrolls. Adding that filter makes the text wrap or appear to wipe across the screen.

### 4. Approve and close setup

1. When OBS shows **Waiting for Twitch approval**, click **Approve on Twitch** in the setup tab. You can also enter the code at [twitch.tv/activate](https://www.twitch.tv/activate).
2. Approve with the broadcaster’s account. The overlay requests `channel:read:ads` so it can listen for ad breaks.
3. Look for **Connected to @yourchannel** in OBS. It disappears after a few seconds. **A transparent source between breaks is normal.**

Close both browser tabs. OBS saves the login locally and attempts to refresh it automatically. To use the overlay in another scene, choose **Add Existing** and select the same source.

## Edit or test without going live

Open **Setup.html → Already paired? Load and save your OBS source**. Select your current **Twitch_Ad_Source.html** before editing so your settings and pairing ID carry over.

| Goal | What to do |
| --- | --- |
| Preview the design | Click **Browser preview 10s** or **Browser preview 60s**. |
| Save changes | Choose **Save current edits without test**. Replace the file OBS uses and refresh the Browser Source. |
| Test in OBS without WebSocket | Choose **Save current edits + one 10s OBS test**. Replace the file and refresh it in OBS within 15 minutes. This saves the design and plays one test. |
| Try temporary changes in OBS | Use **Test in OBS** below. Your saved design returns after the test. |

These tests display the ticker without running a commercial. Only an actual Twitch ad break confirms live event delivery. A test is visible to viewers if you’re live.

<details>
<summary><strong>Optional remote testing and two-PC setups</strong></summary>

You can design on a gaming PC and sync the private HTML file to a streaming PC through a private folder such as OneDrive. Let it finish syncing before loading or refreshing the source. Pair on the PC running OBS. The saved login stays there.

For instant tests, open **Tools → WebSocket Server Settings** on the OBS PC. Enable the server and authentication. Use **Show Connect Info** to find the address, port and password.

In **Setup.html → Optional · Test in OBS**, enter those details. Use **127.0.0.1** only when setup and OBS run on the same computer. From another PC, enter the OBS computer’s private IPv4 address. The usual port is **4455**.

Click **Check connection**, then **Test in OBS · 10s**. Check the active scene. The test reaches all loaded copies of this overlay. Use a trusted local network and keep the password private. You can disable the server afterward if your other tools don’t use it.

</details>

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Setup controls appear in OBS | Select the generated **Twitch_Ad_Source.html** as the local file. |
| Text starts on the left or wipes halfway across | Right-click the source → **Filters → Effect Filters**. Disable **Scroll**. Remove any old custom marquee CSS. |
| Pairing expired or access was revoked | Request a new code, save the new source over the old one, refresh OBS and approve again. |
| Edits don’t appear | Check the exact file path in OBS. Your browser may have saved a second copy in Downloads. |
| Remote test can’t connect | Try **Check connection** on the OBS PC with **127.0.0.1**. The one-time file test also works without WebSocket. |

## Privacy

Share **Setup.html** only. Keep the generated source private because it contains a temporary pairing request. Never post pairing codes, tokens, passwords or your generated file in an issue. To revoke access, use [Twitch Connections](https://www.twitch.tv/settings/connections).

[Twitch app registration](https://dev.twitch.tv/docs/authentication/register-app/) · [Twitch ad break events](https://dev.twitch.tv/docs/eventsub/eventsub-subscription-types/#channelad_breakbegin) · [Jamie Linux on Twitch](https://www.twitch.tv/jamielinux)
