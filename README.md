# Painting Portfolio

My portfolio, painted in front of you by twelve brushes.

It opens on an empty canvas. A brush spirals out a yellow sun (Ravi is the Sanskrit word for sun), others paint my name over it, and my portrait goes from pencil to paint. Scroll and the brushes follow you. At the end, 42 more arrive and paint a sunset.

![Brushes painting the first screen](docs/hero.gif)

| | |
| --- | --- |
| ![Project screenshots painted onto white canvases on a blue wall](docs/work.jpg) | ![A timeline painted as one long folded brush stroke](docs/story.jpg) |
| ![A pencil portrait you can paint on](docs/play.jpg) | ![The finished sunset](docs/sunset.jpg) |

## What's in it

- **Paint with thickness.** Every stroke stores colour and height. A lamp follows your cursor, so the ridges catch the light and fresh paint shines until it dries.
- **Brushes in 3D.** Lacquered handles, metal ferrules and bristles that bend against the stroke. Shadows close up as a brush touches down.
- **Letters painted like a sign painter would.** Each one has its own strokes in order, trimmed to the real letterform.
- **Projects that start as sketches.** A white canvas gets primed, sketched in pencil, then painted. Hover and the real recording plays.
- **A story told in one stroke.** A single brush stroke folds down the page and changes colour with the years.
- **Your turn.** Paint over my pencil portrait and save the picture.
- **Works without the show.** Reduced motion gives you the finished page with no brushes. Without WebGL 2 you get a plain, readable version.

## Run it

There is nothing to install and no build step.

```bash
git clone https://github.com/Ravi-paribrajak/Paint_Brush_Portfolio.git
```

Then open the `Paint_Brush_Portfolio` folder and double-click `index.html`.

## Keys

| Key | What it does |
| --- | --- |
| `T` | Hands-free tour. It waits for the paint, then scrolls on. Scroll or click to stop it. |
| `H` | Hide or show the cursor and the controls |
| `R` | Start over with an empty canvas |
| `S` | Speed: 1×, 2×, ½× |
| `Space` | Pause or resume |
| `M` | Brush sounds on or off |
| `F` | Full screen |

You can also set these in the address: `index.html?tour&clean&speed=2`.

## Make it yours

- **Words, links, projects and colours** are in `js/content.js`.
- **The big name** is in `index.html`. `js/letters.js` has strokes for A to Z, so any name in capitals works.
- **Your photo and screenshots:** put cut-out portraits in `tools/source/` and a `.jpg` and `.mp4` for each project in `media/`, then run:

```bash
uv run --with pillow --with numpy --with opencv-python-headless tools/prepare_pictures.py
```

The names and crops are at the bottom of that script.

## How it's built

Plain HTML, CSS and JavaScript with WebGL 2. No libraries.

| File | What it does |
| --- | --- |
| `js/paint.js` | The paint: strokes, bristles, thickness and light |
| `js/brushes.js` | The 3D brushes and pencils and their shadows |
| `js/crew.js` | Which brush does what, and when |
| `js/letters.js` | The strokes for each letter |
| `js/sunset.js` | Plans the sunset, stroke by stroke |
| `js/sound.js` | Bristle sounds, made in code |
| `js/main.js` | Builds each section's list of jobs, plus the controls |
| `js/content.js` | Everything you'd edit |
| `js/pictures.js` | The painted and pencil pictures, made by the script above |

I tested it in Chrome on a Mac. I have not tried Safari, Firefox or a real phone yet.

## Credits

The idea of brushes painting a web page came from a reel I saw. The code, paint, brushes and sunset here are my own. Fonts are Dela Gothic One and Instrument Sans, both under the SIL Open Font License.

## Licence

MIT.

Built by Ravi Paribrajak. More builds on [YouTube](https://www.youtube.com/@Ravi_Paribrajak), [Instagram](https://www.instagram.com/ravi_paribrajakk/) and [GitHub](https://github.com/Ravi-paribrajak).
