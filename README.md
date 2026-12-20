# DIG

**Learning to Dynamically Ground Human Demonstrations for In-Context Robot Learning**

The static project page is in [docs](docs/). It includes the animated demonstration gallery, authors, affiliations, project resources, overview figure and paper abstract. All images and fonts load locally.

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
- `docs/assets/fonts/` contains Manrope and Source Serif with their licenses.

When the paper is ready for public release, GitHub Pages can serve `main` from `/docs`. Review [Pages visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) before enabling it.
