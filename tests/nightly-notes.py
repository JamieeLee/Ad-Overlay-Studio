"""Verify curated Nightly history without exposing commit subjects."""
import importlib.util
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("nightly_notes", Path(__file__).resolve().parents[1] / "tools/nightly-notes.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

def fake_git(*args):
    if args[0] == "log":
        return "a\nb"
    if args[0] == "show":
        return "Consolidate release documentation." if args[-1] == "b" else ""
    if args[0] == "diff":
        return "+++ b/CHANGELOG.md\n+- Improve update validation.\n+- Improve update validation."
    raise AssertionError(args)

with patch.object(module, "git", side_effect=fake_git):
    assert module.notes_between("old", "new") == ["Improve update validation.", "Consolidate release documentation."]
with patch.object(module, "git", return_value=""):
    assert module.notes_between("old", "new") == ["Maintenance build. No new user-facing changelog entries."]
print("Curated nightly notes and maintenance fallback passed.")
