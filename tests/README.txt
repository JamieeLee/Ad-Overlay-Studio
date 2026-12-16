# Running tests

From the repository root, install dependencies with npm install, then run npm test.

To regenerate the OBS runtime bundle before testing:
  python tools/build.py

To run an individual suite:
  node tests/editor.cjs
  node tests/runtime.cjs

The full npm test command also covers desktop behavior, updates, effects, display motion and OBS live testing. Tests use simulated DOM, storage, file handles and connections. The editor test writes a generated runtime with a fake pairing ticket to the system temporary directory.

Validate real Twitch authorization, OBS behavior and browser permissions separately.
