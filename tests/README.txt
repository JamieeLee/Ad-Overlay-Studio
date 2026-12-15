Run node tests/editor.cjs followed by node tests/runtime.cjs.
These use simulated DOM, storage and file handles; they do not connect to Twitch or OBS.
The editor test writes a generated runtime with a fake pairing ticket to the system temp directory.
