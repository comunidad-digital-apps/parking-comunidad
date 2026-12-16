#!/usr/bin/env python3
"""Offline tests for the conservative Apps Script release bundler."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location(
    "stage_mailapp", ROOT / "tools/release/build-appsscript-bundle.py")
module = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(module)

class BundleTests(unittest.TestCase):
    def make_archive(self, path, *, script_id=module.EXPECTED_SCRIPT_ID, route=module.OLD_ROUTE):
        with zipfile.ZipFile(path, "w") as archive:
            root = "Parking-AppsScript/"
            content = {
                "LegacyBridge.js": "function doPost(e){return parkingBridgeHandlePost_(e)}\n"+route,
                "MailAppOutbox.js": "function parkingMailAppHandle_(body){}",
                "appsscript.json": '{"runtimeVersion":"V8"}',
                ".clasp.json": json.dumps({"scriptId":script_id}),
                "UserWelcome.js": "function userWelcomeMessage_(){}",
                "Code.js": "function code(){}",
                "Incidents.js": "function incident(){}",
            }
            for name, value in content.items():
                archive.writestr(root+name, value)
            archive.writestr("__MACOSX/._Parking-AppsScript", "fake")
        return content

    def test_exact_router_patch_preserves_all_other_source(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)/"original.zip"
            original = self.make_archive(src)
            out = Path(tmp)/"stage.zip"
            result = module.build(src, ROOT, out)
            self.assertTrue(result["script_id_verified"])
            self.assertFalse(result["published"])
            with zipfile.ZipFile(out) as staged:
                names = staged.namelist()
                self.assertIn("OperationalMailAppBridge.gs", names)
                self.assertIn("OperationalEmailTemplates.gs", names)
                self.assertNotIn("__MACOSX/._Parking-AppsScript", names)
                for name, content in original.items():
                    data = staged.read(name).decode()
                    if name == "LegacyBridge.js":
                        self.assertEqual(data, content.replace(module.OLD_ROUTE, module.NEW_ROUTE))
                    else:
                        self.assertEqual(data, content)
                self.assertIn("parkingOperationalMailAppHandle_",
                              staged.read("LegacyBridge.js").decode())
            with zipfile.ZipFile(src) as original_archive:
                self.assertIn(module.OLD_ROUTE, original_archive.read(
                    "Parking-AppsScript/LegacyBridge.js").decode())

    def test_other_project_and_modified_original_route_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)/"foreign.zip"
            out = Path(tmp)/"should-not-exist.zip"
            self.make_archive(src,script_id="another-script")
            with self.assertRaisesRegex(ValueError,"unexpected Apps Script project ID"):
                module.build(src,ROOT,out)
            self.assertFalse(out.exists())
            self.make_archive(src,route="function somethingElse(){}")
            with self.assertRaisesRegex(ValueError,"Original mail router changed"):
                module.build(src,ROOT,out)
            self.assertFalse(out.exists())

if __name__ == "__main__":
    unittest.main()
