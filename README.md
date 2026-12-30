# Hominin Atlas

Explore human evolution through eight interactive skulls, from *Ardipithecus ramidus* to *Homo sapiens*. Rotate a model, inspect its landmarks, compare two species and see which fossils inform each reconstruction.

**[Open the atlas](https://hominin-atlas.thebuggeddev.chatgpt.site/)** · **[Download ZIP](https://github.com/thebuggeddev/hominin/archive/refs/heads/main.zip)** · **[Models and evidence](docs/models.md)**

[![Hominin Atlas showing the Homo sapiens skull with surface landmarks, species library and illustrated study cards](docs/preview.webp)](https://hominin-atlas.thebuggeddev.chatgpt.site/)

## Run locally

Download and extract the ZIP, then open a terminal in the folder containing `index.html`. With Node.js 22 or newer, run the following command.

```sh
npm start
```

Open **[localhost on port 8627](http://127.0.0.1:8627/)**. Press Ctrl+C to stop the server. All models, illustrations, fonts and viewer code are included. You can skip `npm install` for everyday use.

You can also clone the project with Git.

```sh
git clone https://github.com/thebuggeddev/hominin.git
cd hominin
npm start
```

If you have Python 3 instead of Node, run `python3 -m http.server 8627 --bind 127.0.0.1` in the project folder and open the same address.

### Use it offline

Run `npm run standalone` once. Copy **`offline/Hominin Atlas.html`** to a computer and open it in a browser. It includes all eight models and the illustrated lessons. External research links still need internet access.

The regular `index.html` uses HTTP to load model files. Double-clicking it opens the illustrated version. For 3D, use the local server or the standalone file with a WebGL 2 browser.

## Host your own copy

The site is static. It runs at the root of a domain or in a subfolder. It uses relative paths and requires no backend, database, account, API keys or external asset services.

1. Run `npm run stage` from the project folder. This works directly after extraction.
2. Upload the **contents of `dist/`** to your static host, preserving the folders and filenames. The published folder should contain `index.html` at its top level.
3. Open the site over HTTP or HTTPS. Check that switching species loads a different skull. If a host asks for a GLB media type, use `model/gltf-binary`.

For a host connected to Git, set the build command to `node source/stage.cjs` and the publish directory to `dist`. For a host that serves a repository folder directly, the root already contains the complete website. The staged export leaves out development files.

For a self-hosted social preview, update the absolute `og:image` and `twitter:image` addresses in `index.html` to point to your copy of `assets/hominin-atlas.jpg`. To render a new preview from the models, run `node source/share.cjs` with the local server running on port 8627 and Chrome and the development dependencies installed.

The dismissible Tripo banner uses the project's referral link. You can change the link and offer in `index.html` and the corresponding checks in `source/validate.cjs` and `source/public-check.cjs`.

## Study the collection

- Choose a species from the sidebar or use **Library** in the phone navigation. Search by name, feature, place or fossil.
- Drag to rotate, pinch or scroll to zoom, and use **Rotate** for fixed views. Hover, focus or tap a dot to inspect a landmark. Press **L** to toggle labels, or use **Hide disc** for an unobstructed view.
- Open **Fossil evidence** to see the specimen, methods and limits behind the reconstruction. Try **Compare** to examine differences between species.
- Notes, favorites, quiz scores and lesson progress stay in your browser on the current site. Export your notes before switching devices, changing addresses or clearing site data.

The skulls are educational reconstructions. Their proportions draw on fossil research and selected reference geometry. Fine features, internal surfaces, portraits and brain illustrations are interpretive. The meshes are unsuitable for physical measurements. See [how the skulls were made](docs/models.md).

## Develop and test

The checked-in browser bundle lets the website run without a build. To change the 3D viewer, icons or fonts, install the pinned development dependencies and rebuild.

```sh
npm ci
npm run build
npm test
```

| Command | Purpose |
| --- | --- |
| `npm start` | Serve the local site on port 8627. Set `PORT` to override it. |
| `npm run stage` | Copy the public files to `dist/`. |
| `npm run standalone` | Generate the self-contained offline HTML. |
| `npm test` | Check scripts, assets, model headers, species records and landmark coordinates. |
| `npm run test:browser` | Test the illustrated fallback, local model preview, 3D views, touch controls, lessons and responsive layouts in Chrome. |
| `npm run test:live` | Check the served application and all eight model downloads against local files. |

For browser tests, install Google Chrome, run `npm ci` and keep `npm start` running on its default port in a second terminal. To test a deployment, set the `ATLAS_URL` environment variable for `npm run test:live` to its full website address.

| Files | What to edit |
| --- | --- |
| [data.js](data.js) and [studies.js](studies.js) | Species facts, scientific sources, lessons and illustrated studies |
| [app.js](app.js), [interaction.js](interaction.js) and [study.js](study.js) | Navigation, viewer controls and study tools |
| [atlas.css](atlas.css), [responsive.css](responsive.css) and [study.css](study.css) | Layout, mobile navigation and panels |
| [source/viewer.mjs](source/viewer.mjs) | Three.js rendering, lighting and landmark visibility |
| [models/web](models/web) and [models/catalog.js](models/catalog.js) | Compressed GLBs, initial poses and surface annotations |
| [art](art) | Species-specific WebP illustrations |

## Use and credits

You may download, run and self-host Hominin Atlas. Keep the bundled third-party notices with your copy. See [assets](assets) for Three.js, three-mesh-bvh, Meshoptimizer and Lucide licenses, and [fonts](fonts) for the font licenses.

The atlas includes AI-generated illustrations and Tripo meshes refined with Blender. The [research notes](docs/models.md) link to the studies and reference datasets. Original Tripo exports, third-party research datasets and intermediate Blender files are separate from the website.
