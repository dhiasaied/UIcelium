# UIcelium

**A living library of UI elements.** Twelve HTML and CSS components grow as 3D fungi on a field of dark tiles, joined underneath by one shared network.

![UIcelium home view](docs/screenshots/hero.jpg)

## Overview

UIcelium turns a component library into a place you can explore. Every tile holds a fungus that *is* a UI element: a fairy ring is the loader, elf cups are the radio buttons, and a veiled lady is the reveal card. Press one and it behaves like the element it stands for. Open it and you get the working component, controls to restyle it, and the code to copy.

The project is inspired by the atmosphere of [Uiverse](https://uiverse.io/): a near-black page, a large centred headline, a search bar and a grid of live tiles. The concept, 3D models, textures, components and code are original.

## Project Objectives

- Present UI components as objects that can be touched, not only read about.
- Keep the 3D scene and the real code in step: a change of colour, roundness or size appears in both.
- Provide small, dependency-free HTML and CSS components that are ready to use.
- Deliver a detailed 3D experience that remains usable on phones, with reduced motion and without WebGL.

## Features

| Feature | Description |
| --- | --- |
| Interactive 3D field | Twelve procedural fungi, each with its own animation: caps sink, pearls jump, ink drips, spores burst |
| Live search | Filters by name, tag, kind or fungus. Elements that do not match shrink back into the soil |
| Tag filters | Six tags filter the field and light up their threads in the network |
| Mycelium network | Elements that share a tag are joined by a thread. Using an element sends a pulse along its threads |
| Kinds | Six groups (buttons, loaders, switches, inputs, cards, hints), each with its own camera view |
| Element editor | Live preview, eight palette colours plus a custom colour, roundness and size |
| Code export | Copy as HTML, CSS or React, or download a complete HTML page |
| Nursery | Grow up to four elements of your own. They are planted in the field and saved in the browser |
| Direct links | Each original element has its own address, for example `#cap-switch` |

### The elements

| Element | Kind | Played by |
| --- | --- | --- |
| Press Cap | Buttons | Fly agaric |
| Ink Cap | Buttons | Common ink cap |
| Fairy Ring | Loaders | Fairy ring champignon |
| Rising Stems | Loaders | Velvet shank |
| Cap Switch | Switches | Verdigris agaric |
| Cup Radio | Switches | Scarlet elf cup |
| Trough Input | Inputs | Pin mould |
| Slide Stem | Inputs | Milk cap |
| Shelf Card | Cards | Turkey tail |
| Veil Card | Cards | Veiled lady |
| Puffball Tip | Hints | Common puffball |
| Gill Rating | Hints | Golden chanterelle |

## Technologies Used

| Technology | Version | Role |
| --- | --- | --- |
| React | 19.3 | User interface and components |
| Vite | 8.4 | Development server and production build |
| Three.js | 0.188 | 3D rendering |
| React Three Fiber | 9.8 | Three.js scenes as React components |
| Drei | 10.7 | Studio lighting, HTML labels, particles and performance monitoring |
| GSAP | 3.15 | Element animations, pulses and interface transitions |
| Lenis | 1.3 | Smooth scrolling |
| Zustand | 5.1 | Shared state between the page and the scene |
| Fontsource | 5.3 | Self-hosted Gabarito and JetBrains Mono fonts |
| Node.js test runner | Built in | Logic tests |

## UI/UX Design

- **Colour:** a near-black field keeps attention on the elements. The palette takes its names from real fungi, such as amethyst deceiver, chanterelle and verdigris agaric. Violet is reserved for main actions.
- **Typography:** Gabarito, a rounded geometric typeface, is used throughout. JetBrains Mono is used only for code.
- **Interaction:** pressing a fungus plays its behaviour. Its label then offers the code, so trying and taking are two clear steps.
- **Navigation:** scrolling moves the camera across the field, below the tiles, back up to the kinds, and on to the nursery.
- **Accessibility:** every element can also be reached through ordinary buttons and links. Controls have labels and visible focus, <kbd>Esc</kbd> closes the editor, and the `prefers-reduced-motion` setting is respected.

## Project Architecture

The page and the 3D scene are separate layers that share one store.

```mermaid
flowchart LR
  Data["data<br/>elements and snippets"] --> Store["state<br/>Zustand store"]
  Data --> UI["components<br/>React interface"]
  UI <--> Store
  Store <--> Scene["scene<br/>React Three Fiber"]
  Scroll["lib/scroll<br/>Lenis position"] --> Scene
  Scroll --> Store
```

- **One source per element.** `elements.js` describes each element, and `snippets.js` generates its code. The live preview runs the same code that is copied.
- **State from use.** The store counts how often each element is used, and every model derives its own state from that number.
- **Camera from scroll.** `shots.js` defines one view per section, and `Rig.jsx` blends between them.

## Installation

Vite 8 requires Node.js 20.19 or later in the 20.x line, or 22.12 or later.

From the project folder, install the dependencies:

```bash
npm install
```

## Getting Started

Start the development server:

```bash
npm run dev
```

Then open <http://localhost:5291>.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the logic tests |

## Project Structure

```text
uicelium/
├── docs/screenshots/      Images used in this README
├── public/                Favicon
├── src/
│   ├── components/        Navigation, page sections, editor and controls
│   ├── data/              Element catalogue and code templates
│   ├── lib/               Layout, scrolling, routing, colour and random helpers
│   ├── scene/             3D scene, camera, network, geometry and textures
│   │   └── fungi/         The twelve element models
│   ├── state/             Zustand store
│   ├── styles/            Base, section and editor styles
│   ├── App.jsx
│   └── main.jsx
├── tests/                 Logic tests
├── index.html
├── package.json
└── vite.config.js
```

## Configuration

No environment variables or API keys are needed.

| Setting | Location | Default |
| --- | --- | --- |
| Port | `vite.config.js` | `5291` (fixed; Vite stops if it is taken) |
| Base path | `vite.config.js` | `./`, so the build can be served from any folder |
| Elements, tags, kinds and palette | `src/data/elements.js` | 12 elements, 6 tags, 6 kinds, 8 colours |
| Code templates | `src/data/snippets.js` | One per element |
| Camera views | `src/scene/shots.js` | One per section |

Adding `?debug` to the address exposes `window.__uicelium` for inspecting the store and the scene.

## Screenshots & Preview

| Elements | Network |
| --- | --- |
| ![The field of elements](docs/screenshots/elements.jpg) | ![The network with one tag lit](docs/screenshots/network.jpg) |

| Kinds | Grow your own |
| --- | --- |
| ![The kinds section](docs/screenshots/kinds.jpg) | ![The nursery form and its live model](docs/screenshots/grow.jpg) |

| Element editor | Mobile |
| --- | --- |
| ![The editor open on the Cap Switch](docs/screenshots/editor.jpg) | <img src="docs/screenshots/mobile.jpg" alt="UIcelium on a phone" width="240"> |

## Video Presentation

No video presentation is included in the repository yet.

## Performance & Optimization

- **No model, texture or HDR files.** Geometry, surfaces and studio lighting are generated in the browser.
- **Instancing.** Outer tiles, wild caps, moss and pebbles are drawn as instanced meshes, and the fine root hairs are a single draw call.
- **Shared resources.** Shapes are built once and reused, along with most materials.
- **Background warm-up.** Shaders are compiled asynchronously. The page opens after 2.5 seconds at most, and the field fades in when it is ready.
- **Adaptive resolution.** The pixel ratio is capped at 1.5 and drops if the frame rate falls.
- **Split bundles.** The 3D scene loads separately from the interface, so text and controls do not wait for Three.js.

## Responsive Design

| Screen | Behaviour |
| --- | --- |
| Wide | Four columns of tiles, with panels beside the 3D subject |
| Portrait tablet and phone | Two columns of tiles, with panels and the editor below the subject |
| Touch | Tapping an element plays it and shows its label, and vertical swipes still scroll the page |

The layout was checked at 1440 × 900, 820 × 1180 and 390 × 844. If WebGL is unavailable, the page explains this and stays usable as a plain library.

## Security

- The site is fully static: it has no server code, accounts or tracking.
- Names typed by visitors are escaped before they enter the generated HTML.
- Previews run in a sandboxed frame with scripts disabled.
- Saved nursery data stays in the browser's local storage and is validated when it is read.
- Fonts are self-hosted, so the page makes no third-party requests while loading.

## Future Improvements

- Add more elements and kinds to the field.
- Export components for Tailwind CSS.
- Share a tuned or home-grown element through a link.
- Add automated browser tests alongside the logic tests.
- Record a video presentation.

## Author

Dhia Eddine Saied - Full Stack Developer and UI/UX Designer

* GitHub: [@dhiasaied](https://github.com/dhiasaied)
* LinkedIn: [saied-dhia](https://www.linkedin.com/in/saied-dhia)
* TikTok: [@devdhia](https://www.tiktok.com/@devdhia)

## License

© Dhia Eddine Saied — All Rights Reserved.
