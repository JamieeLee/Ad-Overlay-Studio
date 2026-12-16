# Development and testing

This guide is for contributors working on Ad Overlay Studio. For installation, Twitch authorization, overlay design and OBS setup, see the [user guide](README.md).

## Requirements

- Node.js 24 and npm
- Python 3.12
- Windows x64 for desktop installer packaging

## Run from source

```sh
npm install
python tools/build.py
npm start
```

For the portable editor, open Setup.html in Edge or Chrome after generating the runtime bundle.

## Test changes

```sh
npm test
```

See [test instructions](tests/README.txt). Automated tests use simulated environments; validate real Twitch authorization, OBS source installation, scene transitions and browser file permissions separately.

## Package locally

```sh
npm run dist
python tools/package.py
```

The first command builds the Windows installer; the second packages the portable HTML edition. Local packaging does not publish a GitHub release.

## Build channels

| Channel | How to obtain a build |
| --- | --- |
| Stable | Download from [Releases](https://github.com/JamieeLee/Twitch-Ad-Overlay/releases/latest). |
| Development (PTR) | Download an available PTR prerelease from [Releases](https://github.com/JamieeLee/Twitch-Ad-Overlay/releases). |
| Nightly | Open [Actions](https://github.com/JamieeLee/Twitch-Ad-Overlay/actions), select Nightly artifact build, and download an artifact from a successful nightly run. Sign in to GitHub if required. |

The nightly workflow runs on pushes to nightly. Dev/PTR packaging requires manual dispatch with approval on dev; a dev push does not publish a build. Stable packaging runs on a VERSION change on main or an explicit manual dispatch. Nightly artifacts expire after seven days.

## Install and update nightly

Extract the downloaded nightly artifact and run Ad_Overlay_Studio_Nightly_Setup.exe. Nightly has a separate installation and application profile. Use a separate test copy of your marquee to avoid modifying your production OBS source.

To enable nightly desktop updates, install GitHub CLI:

```powershell
winget install --id GitHub.cli --exact
gh auth login
```

Restart Studio, check for updates, and explicitly download and install the desired nightly update. Studio uses the authenticated CLI to retrieve artifacts and verifies the installer against the build manifest. For portable nightly, extract a newer artifact over the separate nightly test folder.

## Source layout

| Path | Purpose |
| --- | --- |
| Setup.html | Editor interface |
| css/ | Editor and overlay styles |
| js/ | Editor modules and generated bundle |
| src/ | OBS source template and runtime |
| desktop/ | Electron application and updater |
| tools/ | Bundle generation and packaging |
| tests/ | Automated regression tests |

After editing runtime source or release notes, run python tools/build.py to regenerate derived files. Do not edit generated bundles by hand.
