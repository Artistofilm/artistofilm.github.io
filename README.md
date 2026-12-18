# Artistofilm website

Website for **Artistofilm** (Andrei Luis Remion), videographer, editor and photographer, Parañaque City.

- Live: https://artistofilm.github.io (GitHub Pages, from the `main` branch, root folder)
- Built and looked after by Xector Dev.

## What's here
| Path | What it is |
|---|---|
| `index.html` | The home page (styles and the video player are inside it) |
| `videos.html` | Video library. Built from `videos.json`, one section per Google Drive folder |
| `videos.json` | The video list. Made automatically from Drive, don't edit by hand |
| `.github/` | The job that re-reads Google Drive every 3 hours and updates `videos.json` |
| `assets/work/` | Photos and video cover images (WebP) |
| `assets/brand/` | Logo mark (SVG), also the browser tab icon |
| `assets/scroll.js` | Scroll motion: hero split, word-by-word headlines, shutter photos, rotating stamp, timecode bar. Plain JS, turns off for “reduce motion” |
| `assets/stamp.js` | The Artistofilm stamp (watermark) in three shapes: circle, square, rect |
| `assets/carousel.js` | Looping photo rows: drift on their own, drag or flick to spin |
| `assets/lightbox.js` | Photo viewer: tap any photo to see it large, arrows/swipe to browse |
| `assets/og-image.jpg` | Picture shown when the link is shared on Facebook, Messenger, Viber |

## Updating
- **New photo:** save it as WebP (about 1800 px on the long side) in `assets/work/`, then add an `<img>` in `index.html`.
- **New video for the Videos page:** just upload it into a folder in the Artistofilm Google Drive folder
  (folder name = section title on the page; rename the file in Drive to change its title).
  It shows up within 3 hours, or right away: GitHub > Actions > "Sync videos from Google Drive" > Run workflow.
  A new folder becomes a new section. Folders with only photos are skipped.
- **New photo in a carousel:** save it as WebP in `assets/work/`, then copy a `<figure class="tile">` line in `index.html`
  and set its width/height to the photo's real size.
- **Stamp on any photo:** add `data-stamp="circle"` (or `square`, `rect`) and `data-stamp-pos="tr"` (tl, tr, bl, br) to the box around it.
- **New video on the home page:** upload it to the Artistofilm Google Drive, set sharing to "Anyone with the link", and copy a
  `<button class="vid" data-id="DRIVE_FILE_ID">` block in `index.html`. Put a cover image in `assets/work/`.
- After changing `scroll.js` or `lightbox.js`, bump the `?v=` number on its `<script>` tag in `index.html` so browsers load the new file.
- Push to `main`; GitHub Pages updates in about a minute.

## Later
- Own domain (e.g. artistofilm.com): add it in Settings → Pages and a `CNAME` file, then update the
  `canonical`, `og:` and sitemap links in `index.html` and `sitemap.xml`.
- Videos currently play from Google Drive. For smoother playback, move them to YouTube or a video host.
