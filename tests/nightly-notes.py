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

current = {"run_number": 56, "head_sha": "current"}
def run(number, branch="nightly", status="completed", conclusion="success"):
    return {"run_number": number, "head_sha": str(number), "head_branch": branch, "status": status, "conclusion": conclusion}
with patch.object(module, "ancestor", return_value=True), patch.object(module, "notes_between", return_value=["Verified change."]):
    sections = module.make_sections(current, [run(55), run(54, conclusion="failure"), run(53, branch="dev"), run(52, status="in_progress"), run(51)])
    assert [section["heading"] for section in sections] == ["Nightly #56 · since #55", "Nightly #55 · since #51"]
print("Local filtering of workflow history passed.")
