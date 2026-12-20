# DIG

**Learning to Dynamically Ground Human Demonstrations for In-Context Robot Learning**

The static project page is in [docs](docs/). It includes the animated demonstration gallery, authors, affiliations, project resources, overview figure, paper abstract, training data, and evaluation videos. All media and fonts load locally.

## Preview

Open `docs/index.html` directly in your browser, or run this command from the repository root.

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory docs
```

Open [the preview](http://127.0.0.1:4173/). For VS Code Remote, forward port 4173 in the Ports panel and open the forwarded address. In GitHub Codespaces, keep the forwarded port private.

## Files

- `docs/index.html` contains the paper title, author list, resource links, overview and abstract.
- `docs/site.css` defines the cover, responsive layout and typography.
- `docs/rings.js` animates the photos. The motion button pauses the gallery. Visitors who prefer reduced motion start with a still image.
- `docs/assets/overview.svg` is a vector export of Figure 1. `docs/overview.js` opens the enlarged figure.
- `docs/assets/icons/` contains three [GitHub Octicons](https://github.com/primer/octicons) and their MIT license.
- `docs/assets/frames/` contains 48 matched triplets of human, simulation and sim-to-real frames.
- `docs/gallery.js` controls the eight-task carousel. Only the selected column plays videos. Click a task, use the arrow keys or swipe to move between tasks.
- `docs/assets/gallery/` contains a silent MP4 and WebP poster for each view of each task. Human and RoboSplat videos are 640 × 360. Simulation videos are 256 × 256. The RoboSplat clips show training data for real-world deployment. All three views in each column use the same 24 fps timeline, matched using the dataset's progress annotations.
- `docs/experiments.js` and `docs/assets/results/` contain the experiment galleries. Simulation and real-world experiments share the same six seen and eight unseen tasks. The robustness rows show lighting changes (1–3) and background generalization (4–6). Only visible previews play. Click a video to open a larger player with playback controls.
- `docs/assets/fonts/` contains Manrope and Source Serif with their licenses.

When the paper is ready for public release, GitHub Pages can serve `main` from `/docs`. Review [Pages visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) before enabling it.
