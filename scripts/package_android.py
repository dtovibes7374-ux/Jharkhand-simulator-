#!/usr/bin/env python3
"""Copies the compiled Vite dist/ bundle into android/app/src/main/assets/www/
and packages the complete Android Studio project as a downloadable ZIP archive.
"""
import os
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
ANDROID_DIR = ROOT / "android"
WWW_DIR = ANDROID_DIR / "app" / "src" / "main" / "assets" / "www"
OUT_ZIP = ROOT / "public" / "downloads" / "jharkhand-life-android-project.zip"


def sync_web_bundle() -> None:
    if not DIST_DIR.is_dir():
        raise SystemExit(f"dist/ not found at {DIST_DIR}. Run 'npm run build' first.")
    if WWW_DIR.exists():
        shutil.rmtree(WWW_DIR)
    WWW_DIR.mkdir(parents=True, exist_ok=True)
    for item in DIST_DIR.iterdir():
        # Do not bundle downloadable ZIP files recursively inside the APK assets!
        if item.name == "downloads":
            continue
        dest = WWW_DIR / item.name
        if item.is_dir():
            ignore = shutil.ignore_patterns("aistudio") if item.name == "assets" else None
            shutil.copytree(item, dest, ignore=ignore)
        else:
            shutil.copy2(item, dest)
    print(f"Synced dist/ -> {WWW_DIR.relative_to(ROOT)}")


def create_zip() -> None:
    OUT_ZIP.parent.mkdir(parents=True, exist_ok=True)
    tmp_zip = OUT_ZIP.with_suffix(".zip.tmp")
    skip_dirs = {".gradle", "build", ".idea"}
    file_count = 0
    with zipfile.ZipFile(tmp_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for dirpath, dirnames, filenames in os.walk(ANDROID_DIR):
            dirnames[:] = sorted(d for d in dirnames if d not in skip_dirs)
            for fname in sorted(filenames):
                if fname.endswith((".jks", ".keystore")):
                    continue
                if fname == "keystore.properties":
                    continue
                full_path = Path(dirpath) / fname
                arcname = Path("android") / full_path.relative_to(ANDROID_DIR)
                zf.write(full_path, arcname.as_posix())
                file_count += 1
    tmp_zip.replace(OUT_ZIP)
    size_mb = OUT_ZIP.stat().st_size / (1024 * 1024)
    print(f"Created {OUT_ZIP.relative_to(ROOT)} ({file_count} files, {size_mb:.2f} MB)")


if __name__ == "__main__":
    sync_web_bundle()
    create_zip()
