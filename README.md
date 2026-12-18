# Artistofilm website

Website for **Artistofilm** (Andrei Luis Remion), videographer, editor and photographer, Parañaque City.

- Live: https://artistofilm.github.io (GitHub Pages, from the `main` branch, root folder)
- Built and looked after by Xector Dev.

## What's here
| Path | What it is |
|---|---|
| `index.html` | The whole one-page site (styles and the video player are inside it) |
| `assets/work/` | Photos and video cover images (WebP) |
| `assets/brand/` | Logo mark (SVG), also the browser tab icon |
| `assets/scroll.js` | Scroll motion: hero split, word-by-word headlines, shutter photos, rotating stamp, timecode bar. Plain JS, turns off for “reduce motion” |
| `assets/lightbox.js` | Photo viewer: tap any photo to see it large, arrows/swipe to browse |
| `assets/og-image.jpg` | Picture shown when the link is shared on Facebook, Messenger, Viber |

## Updating
- **New photo:** save it as WebP (about 1800 px on the long side) in `assets/work/`, then add an `<img>` in `index.html`.
- **New video:** upload it to the Artistofilm Google Drive, set sharing to "Anyone with the link", and copy a
  `<button class="vid" data-id="DRIVE_FILE_ID">` block in `index.html`. Put a cover image in `assets/work/`.
- After changing `scroll.js` or `lightbox.js`, bump the `?v=` number on its `<script>` tag in `index.html` so browsers load the new file.
- Push to `main`; GitHub Pages updates in about a minute.

## Later
- Own domain (e.g. artistofilm.com): add it in Settings → Pages and a `CNAME` file, then update the
  `canonical`, `og:` and sitemap links in `index.html` and `sitemap.xml`.
- Videos currently play from Google Drive. For smoother playback, move them to YouTube or a video host.
