# Lingxiu Cai · Personal Website

My software engineering portfolio, with case studies in full-stack development and computer vision, an interactive 3D weather room, and a mini platformer.

**[Visit the live site](https://clxiu.github.io/MyWeb/)** · [LinkedIn](https://www.linkedin.com/in/lingxiu-cai-67a2291b3/)

## Explore the site

- **[Projects](https://clxiu.github.io/MyWeb/#projects)** — Case studies for [Real-Time Hand Gesture Recognition](https://clxiu.github.io/MyWeb/projects/hand-gesture-recognition/), [Trust Indicator](https://clxiu.github.io/MyWeb/projects/trust-indicator/), and [ProCoder](https://clxiu.github.io/MyWeb/projects/procoder/). The ProCoder page includes a video demo.
- **[Weekly Trend Radar](https://clxiu.github.io/MyWeb/trends/)** ? A weekly topic briefing, rising AI terms, headline clusters, evidence links, and term history.
- **[Background](https://clxiu.github.io/MyWeb/background/)** — Work experience and education.
- **[Weather room](https://clxiu.github.io/MyWeb/#weather)** — Search for a city to see its current weather in the 3D scene, or try simulated conditions.
- **[Mini platformer](https://clxiu.github.io/MyWeb/game/)** — Play the skippable opening game again as a standalone game.

The site adapts to mobile layouts and remembers your light or dark theme preference.

## Run locally

The deployment workflow uses Node.js 22. From the repository root, run:

```sh
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000). To generate a production build in `build/`, run `npm run build`.

## Project structure

| Path | Contents |
| --- | --- |
| [`src/App.js`](src/App.js) | Routes and theme settings |
| [`src/components/pageContent/`](src/components/pageContent/) | Homepage, background and project pages |
| [`portfolioProjects.json`](src/components/pageContent/portfolioProjects.json) | Project summaries, case studies and demo links |
| [`src/components/home/room/`](src/components/home/room/) | Three.js scene, weather effects and OpenWeatherMap integration |
| [`public/models/`](public/models/) | 3D models for the weather room |
| [`public/assets/`](public/assets/) | Portfolio images and other static assets |

Built with React, React Router, Bootstrap, Three.js, React Three Fiber and Drei. Live weather data comes from OpenWeatherMap.

## Trend snapshot

Weekly Trend Radar publishes a data-only snapshot to its public `trend-history` branch after its daily 03:17 UTC run. The Trends page reads that JSON directly. If the live snapshot is unavailable, the page displays the bundled backup.

To refresh the bundled backup from a local report, run:

```sh
python scripts/sync-trends.py ../weekly-trend-radar/out
```

The script exports the report and weekly history into `public/trends-data/`. Commit the updated data to publish it with the next site build.

## Deployment

The [GitHub Pages workflow](.github/workflows/pages.yml) builds and publishes the site when changes are pushed to `main`. It uses the Pages base path for asset URLs and generates static entry points so project, background and game links also work when opened directly.
