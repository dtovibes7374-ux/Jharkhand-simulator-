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
        # Do not bundle downloadable ZIP files, unused src/ copies, or web service worker scripts inside the APK assets.
        if item.name in ("downloads", "src", "sw.js") or item.name.startswith("workbox-"):
            continue
        dest = WWW_DIR / item.name
        if item.is_dir():
            ignore = shutil.ignore_patterns("aistudio") if item.name == "assets" else None
            shutil.copytree(item, dest, ignore=ignore)
        else:
            shutil.copy2(item, dest)
    index_html = WWW_DIR / "index.html"
    if not index_html.is_file():
        raise SystemExit(f"Missing {index_html} after sync.")
    html_text = index_html.read_text(encoding="utf-8")
    if 'src="/assets/' in html_text or 'href="/assets/' in html_text:
        raise SystemExit(
            "Found root-absolute /assets/ URL in android www/index.html. "
            "Set base: './' in vite.config.ts so offline Android WebView loads assets properly."
        )
    if not (WWW_DIR / "assets").is_dir():
        raise SystemExit(f"Missing assets/ directory in {WWW_DIR}.")
    music_dir = WWW_DIR / "audio" / "story" / "music"
    mp3_count = len(list(music_dir.glob("*.mp3"))) if music_dir.is_dir() else 0
    if mp3_count < 6:
        raise SystemExit(f"Expected >= 6 story MP3 files in {music_dir}, found {mp3_count}.")
    print(f"Synced & verified dist/ -> {WWW_DIR.relative_to(ROOT)} ({mp3_count} story MP3s bundled)")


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
