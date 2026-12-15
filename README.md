# Twitch Ad Overlay for OBS

Show a scrolling **ADS IN PROGRESS** message during Twitch ad breaks. The message moves from right to left, then disappears when the break ends. Design your own ticker or start with one of 16 animated and static styles.

Once paired, the overlay runs inside OBS. You can close your browser. No background app, browser dock or OBS WebSocket connection is needed for normal use.

**Try v2.6 before pairing.** [Download the ZIP](https://github.com/JamieeLee/Twitch-Ad-Overlay/archive/refs/heads/main.zip), extract it and open **Setup.html** in Edge or Chrome. Click **Play all 16** to watch each style for six seconds. Press **Esc** to exit.

## Upgrade an existing overlay

1. Back up the `Twitch_Ad_Source.html` file OBS currently uses.
2. Open the new **Setup.html**. Scroll to **Use your current OBS source** and select that file **before editing**. This loads your design and preserves the pairing ID.
3. Choose a look, then click **Save current edits without test**. Replace the original file at the same path. If you use OneDrive, wait for it to sync.
4. Refresh the Browser Source in OBS. Leave the **Scroll** filter off.

Updating the setup page alone won’t change the source running in OBS. You can keep using your existing authorization while it remains valid.

## Quick start

**Set this up while offline.** You’ll use two different files.

| File | Where it goes |
| --- | --- |
| `Setup.html` | Open in Edge or Chrome to design and pair your overlay. |
| `Twitch_Ad_Source.html` | Setup creates this private file for you. Load it in OBS. |

### 1. Download and preview

1. On GitHub, select **Code → Download ZIP**. Extract the ZIP and open **Setup.html** in your browser.
2. Choose a preset under **Pick a look**. Click **Preview 10s** to see your message scroll.
3. Close the preview with **Esc**. Keep the setup tab open.

### 2. Get your Twitch Client ID

Already have a public Twitch app? Reuse its Client ID and skip to step 3.

1. Sign in to the [Twitch Developer Console](https://dev.twitch.tv/console/apps). Twitch requires two-factor authentication to register an app.
2. Choose **Register Your Application**. Enter a unique name and select a suitable category, such as **Application Integration** if available.
3. Choose **Public** as the client type. If a redirect URL is required, enter `https://localhost` and click **Add**. Device pairing doesn’t use the redirect.
4. Create the app, open **Manage**, and copy the **Client ID**. You never need a client secret.

### 3. Add the source to OBS

1. At the bottom of **Setup.html**, expand **First time here? Pair a Twitch account** and paste the Client ID. Optionally enter your channel login to catch approval from the wrong account.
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

## Design your ticker

Select **Shuffle** to try another preset, or start with **Original** for plain white text. The sample scales to fit the editor. Use a scrolling preview to judge the actual text size.

| Controls | What you can change |
| --- | --- |
| Finish & motion | Animated gradients, polished metal, rainbow and flame fills, light sweeps, CRT lines, comic dots, neon pulse, sparkles, embers and snow |
| 3D depth, outline & glow | Extrusion depth, side color, two outline colors and glow radius |
| Drop shadow | Color, opacity, blur and horizontal or vertical offset |
| Font & spacing | Font, weight, italics, letter spacing and background dimming |

**Target seconds per pass** sets the approximate time for one trip across the screen. The overlay fits whole passes into the break. A 90-second break with a 50-second target gets two 45-second passes.

### Add a countdown or channel name

Use the buttons below **Message** or type the placeholders directly.

```text
ADS IN PROGRESS • Back in {remaining} • Thanks for supporting {channel}
```

| Placeholder | Example | Meaning |
| --- | --- | --- |
| `{remaining}` | 00:42 | Time left until the expected end of the break |
| `{duration}` | 01:30 | Total break length |
| `{channel}` | yourchannel | Broadcaster login in OBS |

The editor uses a sample channel name unless you fill in the optional channel field. Leave out the placeholders for a static message.

### Share a theme

Under **Pick a look → Share or load a theme**, choose **Export theme**. The JSON file includes your message and visual settings. Review the message before sharing. To use a theme, load your current source first, import the JSON, then save and refresh the source.

## Edit or test without going live

Open **Setup.html → Use your current OBS source**. Select your current **Twitch_Ad_Source.html** before editing so your settings and pairing ID carry over.

| Goal | What to do |
| --- | --- |
| Preview the design | Click **Preview 10s** or **60s** in the editor. |
| Save changes | Choose **Save current edits without test**. Replace the file OBS uses and refresh the Browser Source. |
| Test in OBS without WebSocket | Choose **Save current edits + one 10s OBS test**. Replace the file and refresh it in OBS within 15 minutes. This saves the design and plays one test. |
| Try temporary changes in OBS | Use **Test in OBS** below. Your saved design returns after the test. |

These tests display the ticker without running a commercial. Only an actual Twitch ad break confirms live event delivery. A test is visible to viewers if you’re live.

<details>
<summary><strong>Optional remote testing and two-PC setups</strong></summary>

You can design on a gaming PC and sync the private HTML file to a streaming PC through a private folder such as OneDrive. Let it finish syncing before loading or refreshing the source. Pair on the PC running OBS. The saved login stays there.

For instant tests, open **Tools → WebSocket Server Settings** on the OBS PC. Enable the server and authentication. Use **Show Connect Info** to find the address, port and password.

In **Setup.html → Optional · Test in OBS**, enter those details. Use **127.0.0.1** only when setup and OBS run on the same computer. From another PC, enter the OBS computer’s private IPv4 address. The usual port is **4455**.

Click **Check connection**, then **Test in OBS · 10s**. Or select **Play all 16 in OBS** for a 96-second showcase. **Stop test** ends it early. Real ad breaks take priority. Check the active scene. The test reaches all loaded copies of this overlay. Use a trusted local network and keep the password private. You can disable the server afterward if your other tools don’t use it.

</details>

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Setup controls appear in OBS | Select the generated **Twitch_Ad_Source.html** as the local file. |
| Text starts on the left or wipes halfway across | Right-click the source → **Filters → Effect Filters**. Disable **Scroll**. Remove any old custom marquee CSS. |
| Pairing expired or access was revoked | Request a new code, save the new source over the old one, refresh OBS and approve again. |
| Edits don’t appear | Check the exact file path in OBS. Your browser may have saved a second copy in Downloads. |
| Remote test can’t connect | See [Windows firewall for two PCs](#windows-firewall-for-two-pcs) or use the one-time file test without WebSocket. |

### Windows firewall for two PCs

If **Check connection** works on the streaming PC using `127.0.0.1` but times out from the gaming PC, check the connection below. You can do this without going live.

**Create the inbound rule on the streaming PC running OBS.** The gaming PC initiates the connection, so its IPv4 address goes in the rule’s `RemoteAddress` field.

| Where | Which address to enter |
| --- | --- |
| Gaming PC · Setup.html and PowerShell test | Streaming PC’s LAN IPv4 address |
| Streaming PC · Windows Firewall rule | Gaming PC’s LAN IPv4 address |

These commands use the default OBS WebSocket port. If you changed it in **Tools → WebSocket Server Settings**, replace `4455` throughout. Keep WebSocket authentication enabled.

#### 1. Gaming PC — test the connection

Open PowerShell and paste both lines. At the prompt, enter the streaming PC’s IPv4 address from **Show Connect Info**.

```powershell
$ObsPC = Read-Host "Streaming PC IPv4 address"
Test-NetConnection -ComputerName $ObsPC -Port 4455
```

- **TcpTestSucceeded is True** — Skip the firewall rule. Check the IP, port, password and browser network permissions in Setup.html.
- **TcpTestSucceeded is False** — Confirm the IP and port. Write down **SourceAddress**, the gaming PC’s address. If it’s missing, run `ipconfig` on the gaming PC and use the IPv4 address of its active network adapter.

#### 2. Streaming PC — allow the gaming PC through Windows Firewall

Open **PowerShell as Administrator** on the streaming PC. Check the active network profile.

```powershell
Get-NetConnectionProfile | Format-Table InterfaceAlias, NetworkCategory
```

The rule below applies only to a **Private** network. Use it on a trusted home network. If the active adapter is Public, this rule will stay inactive. You can use the one-time file test instead. Leave Windows Firewall enabled and do not forward this port on your router.

Paste both lines and enter the **gaming PC’s** IPv4 address when prompted.

```powershell
$GamingPC = [ipaddress](Read-Host "Gaming PC IPv4 address")
New-NetFirewallRule -Name "TwitchAdOverlay-OBS" -DisplayName "OBS WebSocket - Gaming PC" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 4455 -RemoteAddress $GamingPC.IPAddressToString -Profile Private
```

#### 3. Gaming PC — verify the fix

In the same PowerShell window you used in step 1, run the test again.

```powershell
Test-NetConnection -ComputerName $ObsPC -Port 4455
```

Once **TcpTestSucceeded** is **True**, open **Setup.html** and click **Check connection**, then **Test in OBS · 10s**. Watch the preview on the streaming PC.

If the gaming PC’s IP changes later, update the rule’s remote address. To remove the rule created above, run this on the streaming PC in Administrator PowerShell.

```powershell
Remove-NetFirewallRule -Name "TwitchAdOverlay-OBS"
```

## Privacy

Share **Setup.html** only. Keep the generated source private because it contains a temporary pairing request. Never post pairing codes, tokens, passwords or your generated file in an issue. To revoke access, use [Twitch Connections](https://www.twitch.tv/settings/connections).

[Twitch app registration](https://dev.twitch.tv/docs/authentication/register-app/) · [Twitch ad break events](https://dev.twitch.tv/docs/eventsub/eventsub-subscription-types/#channelad_breakbegin) · [Jamie Linux on Twitch](https://www.twitch.tv/jamielinux)
