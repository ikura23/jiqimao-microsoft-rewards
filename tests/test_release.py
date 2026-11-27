# -*- coding: utf-8 -*-
"""
哈基米积分助手（开源发布版） - 结构、清单、油猴元数据与发布包校验测试
"""

from __future__ import annotations

import json
import re
import unittest
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXT = ROOT / "edge-extension"
US = ROOT / "userscript" / "jiqimao-microsoft-rewards.user.js"


class TestOpenSourceRelease(unittest.TestCase):
    def test_edge_manifest_and_files_complete(self) -> None:
        manifest = json.loads((EXT / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["manifest_version"], 3)
        self.assertEqual(manifest["background"]["type"], "module")
        # 确认纯 Edge 插件零本地端口依赖
        for hp in manifest.get("host_permissions", []):
            self.assertNotIn("127.0.0.1", hp)
            self.assertNotIn("localhost", hp)
        for rel in (
            "background.js",
            "panel.html",
            "panel.js",
            "core/profiles.js",
            "core/parser.js",
            "icons/icon16.png",
            "icons/icon32.png",
            "icons/icon48.png",
            "icons/icon128.png",
        ):
            self.assertTrue((EXT / rel).exists(), f"缺少文件: {rel}")

    def test_userscript_greasyfork_metadata_valid(self) -> None:
        text = US.read_text(encoding="utf-8")
        self.assertIn("// ==UserScript==", text)
        self.assertIn("// ==/UserScript==", text)
        for tag in ("@name", "@namespace", "@version", "@description", "@author", "@license", "@match", "@grant"):
            self.assertRegex(text, rf"//\s+{re.escape(tag)}\s+\S+", f"缺少油猴头字段 {tag}")
        self.assertIn("MIT", text)
        self.assertIn("#skipPuzzle", text)
        self.assertIn("GM_xmlhttpRequest", text)

    def test_release_zip_exists_and_contains_manifest(self) -> None:
        zips = list((ROOT / "dist").glob("jiqimao-microsoft-rewards-edge-v*.zip"))
        self.assertTrue(zips, "未找到构建好的 dist/*.zip 发布包")
        with zipfile.ZipFile(zips[0], "r") as zf:
            names = set(zf.namelist())
            self.assertIn("manifest.json", names)
            self.assertIn("background.js", names)
            self.assertIn("panel.html", names)


if __name__ == "__main__":
    unittest.main()
