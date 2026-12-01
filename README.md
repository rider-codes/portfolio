# Rahul Srivastava — Portfolio

A single-page portfolio site. No build step, no framework — just `index.html`, `styles.css`, `script.js`.

## Preview locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000

(Or just double-click `index.html` — everything works from `file://` too.)

## Before you publish — fill these in

1. **GitHub / LinkedIn URLs** — set: `github.com/rider-codes` and
   `linkedin.com/in/rahul-srivastava-lkn`. To change them, edit the `PROFILES`
   object near the bottom of `script.js`; every GitHub / LinkedIn link on the
   page updates from there.
2. **Projects** — Doorknock, TaskWrite and Ledgerline, each with a demo/website
   and GitHub link. Edit the `href` on each `.case__link` in `index.html`.
3. **Résumé** — `Rahul_Srivastava_Resume_2026-11-18.pdf` sits next to
   `index.html` and is linked from the nav button. When you update it, save the new
   PDF under a *new filename* and change the nav `href` (browsers cache by URL).

## Deploy

**Live:** https://rahul-portfolio-kappa-one.vercel.app
**Dashboard:** https://vercel.com/rahuls-projects-71c31270/rahul-portfolio

The folder is linked to the Vercel project (`.vercel/`). To ship an update:

```bash
cd "D:\Rahul\Portfolio"
vercel deploy --prod
```

Custom domain: add it in the Vercel dashboard → Settings → Domains.
For auto-deploy on every push, connect a GitHub repo to the project instead.

## Editing content

Everything is plain HTML in `index.html`, grouped by section with comments
(`<!-- ===== EXPERIENCE ===== -->` etc.). Colors live as CSS variables at the top
of `styles.css` — `--accent` is the Goldman Sachs blue and `--radius` the corner
rounding; change either once to re-theme. Asset links carry `?v=N` — bump it in
`index.html` when you edit CSS/JS so browsers don't serve a stale cache.
