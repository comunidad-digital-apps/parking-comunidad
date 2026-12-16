#!/usr/bin/env python3
"""Build a minimal-diff Apps Script staging ZIP from the owner's original export.

This command NEVER calls Google APIs, clasp, Supabase or GitHub.
It refuses to modify the original ZIP and preserves existing Apps Script files.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import tempfile
import zipfile

EXPECTED_SCRIPT_ID = "129oBkDKV0_fc2ezwks0jV2ybQvWS5Ouni9xNE2XQtkWcLMRJ4ubwXHNz"
OLD_ROUTE = "if(body.action==='mail.outbox.send')return parkingMailAppHandle_(body);"
NEW_ROUTE = "if(body.action==='mail.outbox.send')return parkingOperationalMailAppHandle_(body);"
NEW_FILES = {
    "OperationalEmailTemplates.gs": "legacy-apps-script/OperationalEmailTemplates.preview.gs",
    "OperationalMailAppBridge.gs": "legacy-apps-script/OperationalMailAppBridge.gs",
}

def build(source: Path, repository: Path, output: Path) -> dict:
    if not source.is_file():
        raise ValueError(f"Original Apps Script export missing: {source}")
    if not all((repository / p).is_file() for p in NEW_FILES.values()):
        raise ValueError("A required versioned Apps Script module is missing from this branch")
    with zipfile.ZipFile(source) as source_zip:
        names = source_zip.namelist()
        base = "Parking-AppsScript/"
        required = ["LegacyBridge.js", "MailAppOutbox.js", "appsscript.json",
                    ".clasp.json", "UserWelcome.js", "Code.js"]
        for name in required:
            if base + name not in names:
                raise ValueError(f"Missing original Apps Script file: {name}")
        config = json.loads(source_zip.read(base + ".clasp.json"))
        if config.get("scriptId") != EXPECTED_SCRIPT_ID:
            raise ValueError("Refusing to stage an unexpected Apps Script project ID")
        original_bridge = source_zip.read(base + "LegacyBridge.js").decode("utf-8")
        if original_bridge.count(OLD_ROUTE) != 1:
            raise ValueError("Original mail router changed: refusing an unsafe bulk replacement")
        if any(base + f in names for f in NEW_FILES):
            raise ValueError("New filenames already exist; do not overwrite remote project files")
        # No extracted paths, no ../ paths and no symlink handling: output is rebuilt
        # only from validated members. Do not copy __MACOSX or hidden local secrets.
        result = {}
        for name in names:
            if not name.startswith(base) or name.endswith("/"):
                continue
            relative = name[len(base):]
            if relative.startswith(".") and relative != ".clasp.json":
                continue
            if (not relative or relative.startswith("/") or ".." in Path(relative).parts
                    or "\\" in relative):
                raise ValueError(f"Unsafe ZIP member: {name}")
            data = source_zip.read(name)
            if relative == "LegacyBridge.js":
                data = original_bridge.replace(OLD_ROUTE, NEW_ROUTE).encode("utf-8")
            result[relative] = data
    for target, path in NEW_FILES.items():
        result[target] = (repository / path).read_bytes()
    if b"function parkingOperationalMailAppHandle_(" not in result["OperationalMailAppBridge.gs"]:
        raise ValueError("The new handler does not match the patched route")
    if b"function parkingMailTemplatePreview_(" not in result["OperationalEmailTemplates.gs"]:
        raise ValueError("The HTML renderer is missing")
    output.parent.mkdir(parents=True, exist_ok=True)
    if output.resolve() == source.resolve():
        raise ValueError("Output must not overwrite the original ZIP")
    with tempfile.NamedTemporaryFile(dir=output.parent, suffix=".zip", delete=False) as handle:
        temp = Path(handle.name)
    try:
        with zipfile.ZipFile(temp, "w", compression=zipfile.ZIP_DEFLATED) as dest:
            for name in sorted(result):
                dest.writestr(name, result[name])
        temp.replace(output)
    finally:
        temp.unlink(missing_ok=True)
    return {
        "script_id_verified": True,
        "files": len(result),
        "mail_route_patched": True,
        "changed_files": ["LegacyBridge.js", *NEW_FILES.keys()],
        "sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
        "archive": str(output),
        "published": False,
        "emails_sent": False,
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", required=True, type=Path)
    parser.add_argument("--repo-root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    print(json.dumps(build(args.archive, args.repo_root, args.output), indent=2))
