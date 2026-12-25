#!/usr/bin/env python3
"""Package web-app/ into ui.zip and update manifest.json (with SHA-256 & patch version bump)."""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import os
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web-app"
OUT_ZIP = ROOT / "ui.zip"
ROOT_MANIFEST = ROOT / "manifest.json"
WEB_MANIFEST = WEB_DIR / "manifest.json"
ANDROID_ASSET_ZIP = ROOT / "android" / "app" / "src" / "main" / "assets" / "ui.zip"

INCLUDE_EXTS = {".html", ".css", ".js", ".json", ".csv", ".tsv", ".svg", ".png", ".jpg", ".webp", ".txt"}
EXCLUDE_NAMES = {"manifest.json"}  # manifest is written last with updated hash/version


def bump_patch(version: str) -> str:
    parts = version.strip().lstrip("v").split(".")
    nums = [int(p) if p.isdigit() else 0 for p in parts[:3]]
    while len(nums) < 3:
        nums.append(0)
    nums[2] += 1
    return ".".join(str(n) for n in nums)


def build_zip(target: Path, manifest_data: dict) -> tuple[str, int]:
    files: list[Path] = []
    for p in sorted(WEB_DIR.rglob("*")):
        if not p.is_file():
            continue
        if p.name in EXCLUDE_NAMES or p.name.startswith("."):
            continue
        if p.suffix.lower() not in INCLUDE_EXTS:
            continue
        files.append(p)

    # Deterministic timestamps so identical contents yield identical SHA-256
    fixed_dt = (2026, 1, 1, 0, 0, 0)
    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for p in files:
            rel = p.relative_to(WEB_DIR).as_posix()
            info = zipfile.ZipInfo(rel, date_time=fixed_dt)
            info.compress_type = zipfile.ZIP_DEFLATED
            zf.writestr(info, p.read_bytes())

        manifest_bytes = (json.dumps(manifest_data, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
        m_info = zipfile.ZipInfo("manifest.json", date_time=fixed_dt)
        m_info.compress_type = zipfile.ZIP_DEFLATED
        zf.writestr(m_info, manifest_bytes)

    raw = target.read_bytes()
    return hashlib.sha256(raw).hexdigest(), len(raw)


def main() -> int:
    bump = "--bump" in sys.argv
    if not WEB_DIR.is_dir():
        print(f"ERROR: {WEB_DIR} not found", file=sys.stderr)
        return 1

    prev = {}
    if WEB_MANIFEST.is_file():
        prev = json.loads(WEB_MANIFEST.read_text(encoding="utf-8"))
    elif ROOT_MANIFEST.is_file():
        prev = json.loads(ROOT_MANIFEST.read_text(encoding="utf-8"))

    # Compute content hash over source files (excluding manifest itself)
    src_hasher = hashlib.sha256()
    for p in sorted(WEB_DIR.rglob("*")):
        if not p.is_file() or p.name in EXCLUDE_NAMES or p.name.startswith("."):
            continue
        if p.suffix.lower() not in INCLUDE_EXTS:
            continue
        src_hasher.update(p.relative_to(WEB_DIR).as_posix().encode("utf-8"))
        src_hasher.update(b"\0")
        src_hasher.update(p.read_bytes())
        src_hasher.update(b"\0")
    content_hash = src_hasher.hexdigest()

    changed = content_hash != prev.get("contentHash")
    version = str(prev.get("version") or "1.0.2")
    if bump and changed:
        version = bump_patch(version)

    repo = os.environ.get("GITHUB_REPOSITORY", "SinghAnup0/App-quiz-hybrid-")
    branch = os.environ.get("GITHUB_REF_NAME", "main")
    raw_base = f"https://raw.githubusercontent.com/{repo}/{branch}"

    manifest = {
        "appName": prev.get("appName", "Parikshawala"),
        "version": version,
        "entry": "index.html",
        "uiBundle": "ui.zip",
        "uiUrl": f"{raw_base}/ui.zip",
        "questionsFile": "questions.csv",
        "questionsUrl": f"{raw_base}/questions.csv",
        "driveFallbackFolderId": prev.get("driveFallbackFolderId", "1KeAxFkej1x2BGQL9nyKLN9GFEdMks9V7"),
        "driveManifestUrl": prev.get("driveManifestUrl", ""),
        "updatedAt": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d"),
        "contentHash": content_hash,
        "notes": prev.get(
            "notes",
            "Unified web app linking Screens 1-7 with offline Excel/CSV import, Firebase Auth/Firestore bridge, and Friendly Quiz Challenge Codes."
        ),
    }

    sha256, size_bytes = build_zip(OUT_ZIP, manifest)
    manifest["sha256"] = sha256
    manifest["sizeBytes"] = size_bytes

    manifest_text = json.dumps(manifest, indent=2, ensure_ascii=False) + "\n"
    WEB_MANIFEST.write_text(manifest_text, encoding="utf-8")
    ROOT_MANIFEST.write_text(manifest_text, encoding="utf-8")

    # Sync fallback bundle inside Android APK assets if android/ exists
    if ANDROID_ASSET_ZIP.parent.is_dir():
        shutil.copy2(OUT_ZIP, ANDROID_ASSET_ZIP)
        print(f"Copied fallback bundle -> {ANDROID_ASSET_ZIP.relative_to(ROOT)}")

    print(f"Packed ui.zip v{version} ({size_bytes} bytes, sha256={sha256[:12]}..., changed={changed})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
