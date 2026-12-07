# CXESTY ON TOP · Catppuccin Orbital Station

> Personal site for **Cxesty (`@ttdssb`)** — live at https://ttdssb.github.io/cxesty/

## Aesthetic & Features

- **Catppuccin Macchiato × Cxesty VS Code Theme**: Built directly around `#24273A` Base, `#1E2030` Mantle, and `#F5C2E7` Sakura Pink accents (`tab.activeBorderTop`, status bar, cursor, badges).
- **Interactive Space Cabin Pixel Wallpaper**: Multi-layer mouse-parallax WebP background with Bayer-dithered cosmic aurora, twinkling pixel stars, constellations, live CRT oscilloscope, and click-to-shoot pixel meteors.
- **Interactive `catppuccin-shell` Terminal**: Real browser shell supporting `omfetch`, `projects`, `meteor`, `meow`, `ping`, `theme`, `crt`, `komari`, `wallpaper`, `help` + VS Code **PowerMode** typing sparks.
- **VS Code Command Palette (`Ctrl+K`)** & **Persistent Status Bar** with live Beijing UTC+8 clock, New Year countdown, and an interactive pettable Kitty companion.
- **3 Switchable Themes**: `Macchiato` (default), `Orbital CRT`, and `Komari` (lazy-loaded compressed collage easter egg).

## Mainland China Connectivity Optimizations

1. **99% Payload Reduction**: Replaced the original `8.65 MB` hero JPG & `229 KB` fake ICO with ultra-light WebP/SVG assets (`space-poster.webp` 71 KB, `avatar-glitch.webp` 26 KB, `favicon.svg` < 1 KB, `komari-collage.webp` 205 KB lazy-loaded only on demand).
2. **Zero Blocked External Dependencies**: No Google Fonts, no external JS/CSS CDNs, no overseas trackers. Local-first `JetBrainsMono NF` + native CJK sans font stack renders with zero FOIT.
3. **Click-to-Load Bilibili Facade**: Preserves `BV1H1N76PEPv` without blocking initial page load.
4. **China-Resilient Service Worker (`sw.js`)**: Stale-While-Revalidate for assets + 1.5s fast-timeout cache fallback for navigations so repeat visits load in < 50 ms even when GitHub Pages fluctuates.
5. **100% Portable Relative Paths**: Works seamlessly on both GitHub Pages subpath (`/cxesty/`) and root-domain China-fast mirrors without code changes.

## 1-Click China Edge Mirror Deployment (Zero Cost)

Because `*.github.io` routes through overseas Fastly IPs that can occasionally throttle in Mainland China, you can connect this exact repo to a China-friendly edge host for auto-sync on every `git push`:

- **Tencent EdgeOne Pages** (`https://edgeone.ai/products/pages`) — Connect GitHub `ttdssb/cxesty`, Framework: `None / Static`, Output Dir: `.`
- **Aliyun ESA Pages** (`https://www.aliyun.com/product/esa`) — Connect GitHub `ttdssb/cxesty`, Output Dir: `.`
- **Cloudflare Pages** (`https://pages.cloudflare.com`) — Connect GitHub `ttdssb/cxesty`, Build command: *(empty)*, Output Dir: `.` (`_headers` is preconfigured!)

## Adding a New Post

1. Duplicate `posts/my-first-post/index.html` into `posts/<your-slug>/index.html`.
2. Edit title, date, and content inside `<div class="prose">`.
3. Add a card entry to `posts/index.html`, `index.html` (`#posts`), and `index.xml`.
