"""Build videos.json from Andrei's Google Drive folder.

Every folder inside the main Drive folder becomes a section on videos.html,
titled with the folder's name. The video files inside it (and inside its sub-folders)
become that section's videos. Folders with no videos (photo folders) are skipped.

The Drive folder must be shared as "Anyone with the link". No API key is needed.
Runs on GitHub Actions (.github/workflows/sync-videos.yml) and can be run by hand:
    python .github/scripts/sync_videos.py
"""
import html
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

ROOT_FOLDER = "15ZgjoB6mY8R7P9tSa-IrFVIeKEqy4h81"  # Artistofilm portfolio folder on Google Drive
VIDEO_EXT = {"mp4", "mov", "m4v", "webm", "avi", "mkv", "3gp"}
OUT = Path(__file__).resolve().parents[2] / "videos.json"

ENTRY = re.compile(r'<a href="(https://drive\.google\.com/[^"]+)"[^>]*>.*?flip-entry-title">([^<]+)<', re.S)


def fetch(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (site sync)"})
            return urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "replace")
        except Exception as e:  # network hiccup: wait and retry
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))


def list_folder(folder_id):
    page = fetch("https://drive.google.com/embeddedfolderview?id=" + folder_id)
    items = []
    for url, name in ENTRY.findall(page):
        name = html.unescape(name).strip()
        f = re.search(r"/folders/([\w-]+)", url)
        d = re.search(r"/file/d/([\w-]+)", url)
        if f:
            items.append({"folder": True, "id": f.group(1), "name": name})
        elif d:
            items.append({"folder": False, "id": d.group(1), "name": name})
    return items


def is_video(name):
    return "." in name and name.rsplit(".", 1)[1].lower() in VIDEO_EXT


def nice_title(filename):
    """Turn a file name into a readable title, or '' when the name is machine-made."""
    t = filename.rsplit(".", 1)[0] if "." in filename else filename
    t = t.replace("\ufffd", "ñ").replace("_", " ")
    t = re.sub(r"\s*\(\d+\)$", "", t)            # "aurea final (1)" -> "aurea final"
    t = re.sub(r"\s+final$", "", t, flags=re.I)  # "aurea final" -> "aurea"
    t = re.sub(r"\s+", " ", t).strip(" .-")
    junk = (
        re.match(r"^\d{8,}", t)
        or re.search(r"publer\.com|saveinta|snaptik|ssstik|^copy\s|^videoplayback|^vid[\s-]?\d|^img[\s-]?\d|^pxl\s?\d", t, re.I)
        or (" " not in t and len(t) > 24)
    )
    if junk or not t:
        return ""
    t = re.sub(r"\.\d+$", "", t)                   # "graphins.1" -> "graphins"
    letters = [c for c in t if c.isalpha()]
    if letters and (all(c.isupper() for c in letters) or all(c.islower() for c in letters)):
        t = title_case(t)                          # ALL CAPS or all lower -> Title Case
    return t[0].upper() + t[1:]


SMALL = {"sa", "ng", "ang", "at", "na", "mga", "ni", "and", "of", "the", "a", "an", "as", "in", "on", "for", "to", "vs"}
KEEP_UPPER = {"pov", "ai", "bts", "tvc", "ph", "diy", "ootd", "vlog"}


def title_case(t):
    words = t.lower().split(" ")
    out = []
    for i, w in enumerate(words):
        if w in KEEP_UPPER:
            out.append(w.upper())
        elif i and w in SMALL:
            out.append(w)
        else:
            out.append(w[:1].upper() + w[1:])
    return " ".join(out)


def collect(folder_id, prefix=""):
    """All videos inside a folder, including its sub-folders (their name is kept as a small tag)."""
    videos = []
    for it in list_folder(folder_id):
        if it["folder"]:
            videos += collect(it["id"], (prefix + " / " if prefix else "") + it["name"])
        elif is_video(it["name"]):
            videos.append({"id": it["id"], "title": nice_title(it["name"]), "group": prefix})
    return videos


def main():
    sections = []
    for it in list_folder(ROOT_FOLDER):
        if not it["folder"]:
            continue
        vids = collect(it["id"])
        if vids:
            sections.append({"name": it["name"], "folder": it["id"], "videos": vids})
    if not sections:
        sys.exit("No videos found. Drive may be down or the folder is no longer shared; keeping the old videos.json.")
    data = {"source": "https://drive.google.com/drive/folders/" + ROOT_FOLDER, "sections": sections}
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{sum(len(s['videos']) for s in sections)} videos in {len(sections)} sections -> {OUT.name}")


if __name__ == "__main__":
    main()
