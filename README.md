# Sachit — Painted Portfolio

My personal portfolio, painted live in the browser by twelve brushes. **[Live site →](https://my-better-portfolio.sachit1751.workers.dev/)**

It opens on an empty canvas. A brush spirals out a yellow sun, others paint **SACHIT** across it, and the portrait moves from pencil sketch to paint. Scroll and the brushes follow you through my featured projects, how I work, and an interactive easel. At the end, brushes arrive and paint a sunset.

## Featured Projects

- **Audify** — Open-source music player for Android, Android TV, Wear OS, and Windows desktop (`Kotlin`, `Jetpack Compose`). [Live](https://audify-music.vercel.app) · [GitHub](https://github.com/sachit1751-art/Audify)
- **SKY ROMs** — Android custom ROM discovery and community platform (`React`, `TypeScript`, `Supabase`, `PostgreSQL`, `Capacitor`). [Live](https://sky-roms.vercel.app) · [GitHub](https://github.com/sachit1751-art/SKY-website-v2)
- **PK Road App** — Community management platform for Panchkuian Road Railway Colony (`React`, `TypeScript`, `Supabase`, `PostgreSQL`).
- **Termux Ultimate** — One-command setup for an Android terminal dev environment (`Shell`, `Python`, `Node.js`, `Rust`, `Go`). [GitHub](https://github.com/sachit1751-art/Termux-ultimate)
- **ZNS Nexus** — Creative digital agency website. [Live](https://zns-nexus.vercel.app) · [GitHub](https://github.com/sachit1751-art/zns-nexuso)
- **3D Portfolio** — Interactive developer portfolio built with Three.js and WebGL. [Live](https://sachin-portfoli.vercel.app/) · [GitHub](https://github.com/sachit1751-art/sachit-3d-portfolio)

### More Tools, Libraries & Experiments

- **InnerTubeX** — Lossless-capable Kotlin Multiplatform YouTube InnerTube client library. [GitHub](https://github.com/sachit1751-art/innertubex)
- **HAIRLINE** — Minimalist typing-game arcade. [Live](https://type-fg.sachit1751.workers.dev) · [GitHub](https://github.com/sachit1751-art/Type-fight-)
- **Osinct API Workspace** — Authenticated API testing workspace.
- **Nexus Leads** — Lead management and outreach workflow. [GitHub](https://github.com/sachit1751-art/sales-crm)

## What's in it

- **Paint with thickness.** Every stroke stores colour and height. A lamp follows your cursor so ridges catch the light and fresh paint shines until it dries.
- **Brushes in 3D.** Lacquered handles, metal ferrules, and bristles that bend against the stroke with dynamic shadows.
- **Letters painted like a sign painter would.** Each letter has its own strokes in order, trimmed to the real letterform.
- **Projects that start as sketches.** Each mockup is primed, sketched in pencil, and painted onto its canvas.
- **How I work.** A single brush stroke folds down the page and changes colour across each section.
- **Your turn.** Paint over the pencil easel and download the result.
- **Works without the show.** Reduced motion shows the finished page with no brushes. Without WebGL 2, a plain readable version renders.

## Run it

Nothing to install and no build step:

```bash
git clone https://github.com/sachit1751-art/my-better-portfolio-.git
```

Then open the `my-better-portfolio-` folder and double-click `index.html`, or serve it locally:

```bash
python3 -m http.server 4173
```

## Keys

| Key | What it does |
| --- | --- |
| `T` | Hands-free tour. Waits for the paint, then scrolls on. Scroll or click to stop it. |
| `H` | Hide or show the cursor and controls |
| `R` | Start over with an empty canvas |
| `S` | Speed: 1×, 2×, ½× |
| `Space` | Pause or resume |
| `M` | Brush sounds on or off |
| `F` | Full screen |

You can also pass flags in the URL: `index.html?tour&clean&speed=2`.

## Rebuild pictures & mockups

Put cut-out portraits in `tools/source/` and `.jpg` mockups for each project in `media/`, then run:

```bash
uv run --with pillow --with numpy --with opencv-python-headless tools/prepare_pictures.py
```

This generates the oil-painted and pencil versions and packs them into `js/pictures.js`.

## Structure

Plain HTML, CSS, and JavaScript with WebGL 2. No libraries.

| File | What it does |
| --- | --- |
| `js/paint.js` | The paint: strokes, bristles, thickness, and light |
| `js/brushes.js` | The 3D brushes, pencils, and shadows |
| `js/crew.js` | Task scheduler for the brushes |
| `js/letters.js` | Stroke definitions for A–Z display letters |
| `js/sunset.js` | Procedural sunset stroke planner |
| `js/sound.js` | Bristle sounds generated with Web Audio API |
| `js/main.js` | Section job builder, easel, hover video, and controls |
| `js/content.js` | Links, colours, projects, and timeline |
| `js/pictures.js` | Inlined painted and pencil textures (generated) |

## Contact

- **Email:** [sachit1751@gmail.com](mailto:sachit1751@gmail.com)
- **GitHub:** [github.com/sachit1751-art](https://github.com/sachit1751-art)
- **LinkedIn:** [linkedin.com/in/sachit1751](https://www.linkedin.com/in/sachit1751)
- **3D Portfolio:** [sachin-portfoli.vercel.app](https://sachin-portfoli.vercel.app/)

## Credits & Licence

Customized by **Sachit** (`sachit1751-art`). Built on the MIT-licensed [Painting Portfolio](https://github.com/Ravi-paribrajak/Paint_Brush_Portfolio) by Ravi Paribrajak. Fonts are Dela Gothic One and Instrument Sans, both under the SIL Open Font License.
