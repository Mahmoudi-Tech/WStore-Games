# Witcher Store Games — Official Website

Static official website for **Witcher Store Games** (`https://witcherstore.wasmer.app`), built to match the Android app's exact dark gaming visual identity, official logo (`wstore_logo_custom.png`), color palette (`Color.kt`), and bundled `Tajawal` font.

## Features
- **Exact Brand Identity:** Uses the exact app logo, colors (`#08090D`, `#0A0B10`, `#13151F`, `#BEEE11`, `#CAF509`, `#7FA802`, `#00E676`, `#00E5FF`), and local `Tajawal` fonts (no external font CDN needed).
- **Automatic GitHub Releases Sync:** Fetches live release data, real APK download links, version number, build number (when provided in release notes), publish date, file size, and categorized changelog (features/fixes) directly from `https://github.com/Mahmoudi-Tech/WStore-Games`.
- **Safe & Resilient:** Includes 5-minute `localStorage` caching, Atom XML feed fallback if rate-limited, clear error/missing-APK states, and zero fake or mock release entries.
- **RTL/LTR & SEO:** Arabic RTL default with English LTR switcher, semantic HTML, Open Graph/Twitter cards, JSON-LD `SoftwareApplication` schema, `robots.txt`, and `sitemap.xml`.

## Deployment
Deploy the contents of this `/website/` directory directly as a static site to:
- **Wasmer Edge:** `https://witcherstore.wasmer.app`
- **GitHub Pages** or any static hosting provider.

No build step is required.
