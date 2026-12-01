# Rahul Srivastava — Portfolio

My portfolio site. I'm an agentic AI engineer: I build LLM agents and the backends behind them.

**Live:** https://rahul-portfolio-kappa-one.vercel.app

## Built with

Plain HTML, CSS and JavaScript, with no framework and no build step. It's set in [Anton](https://fonts.google.com/specimen/Anton) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) and deployed on Vercel.

## Highlights

- **Motion:** an intro loader, scroll reveals, stat count-ups and a looping example agent run, all of which respect `prefers-reduced-motion`.
- **Build log:** a GitHub contribution graph drawn from a snapshot embedded in the page, then refreshed from a [public contributions API](https://github-contributions-api.jogruber.de). If the request fails, the snapshot stays.
- **Toolkit:** pick a skill group to spotlight it, animated with View Transitions where the browser supports them.
- **Booking:** the Cal.com embed loads only when you hover over or click "Book a call".

## Run locally

```bash
git clone https://github.com/rider-codes/portfolio.git
cd portfolio
python -m http.server 8000
```

Then open http://localhost:8000.

## Project structure

| Path          | What's in it                                          |
| ------------- | ----------------------------------------------------- |
| `index.html`  | All page content, grouped by section with comments    |
| `styles.css`  | Styles, with color and font variables at the top      |
| `script.js`   | Loader, scroll effects, toolkit, agent run, booking   |
| `activity.js` | GitHub contribution graph                             |
| `img/`        | Project screenshots                                   |
| `vercel.json` | Vercel settings and cache headers                     |

CSS and JavaScript files are cached for a year, so after editing one, bump its `?v=N` in `index.html`.
