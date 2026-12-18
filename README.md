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
| `assets/motion.js`, `assets/vendor/` | Headline entrance animation (anime.js, MIT licence kept in the file header) |
| `assets/og-image.jpg` | Picture shown when the link is shared on Facebook, Messenger, Viber |

## Updating
- **New photo:** save it as WebP (about 1800 px on the long side) in `assets/work/`, then add an `<img>` in `index.html`.
- **New video:** upload it to the Artistofilm Google Drive, set sharing to "Anyone with the link", and copy a
  `<button class="vid" data-id="DRIVE_FILE_ID">` block in `index.html`. Put a cover image in `assets/work/`.
- Push to `main`; GitHub Pages updates in about a minute.

## Later
- Own domain (e.g. artistofilm.com): add it in Settings → Pages and a `CNAME` file, then update the
  `canonical`, `og:` and sitemap links in `index.html` and `sitemap.xml`.
- Videos currently play from Google Drive. For smoother playback, move them to YouTube or a video host.
