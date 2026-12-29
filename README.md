# Ligand-X website

Standalone static microsite for `www.ligand-x.com`.

## Local preview

```bash
npm run dev
```

Open `http://127.0.0.1:8080/`.

The development server rebuilds the site and refreshes the browser whenever
`index.html`, `ligand-x-assets/`, or the build metadata changes. It uses only
Node.js, so there are no packages to install.

For a one-time production build and a preview without automatic refresh, run:

```bash
npm run build
python3 -m http.server 8080 --directory dist
```

The build emits crawlable HTML for the homepage, product pages, topic landings
(`/molecular-docking/`, `/molecular-dynamics/`, `/docking-to-md/`), docs guides,
and benchmarks, along with the sitemap, structured data, `robots.txt`, and the
GitHub Pages `404.html`. The React interface replaces the static page content
after JavaScript starts.

Copy for titles, descriptions, and landings lives in
`ligand-x-assets/copy.js`. Routes live in `ligand-x-assets/routes.js`. Guide
bodies live in `ligand-x-assets/guides.js`. Getting Started sub-pages live in
`ligand-x-assets/getting-started.js`. `scripts/build-site.js` reads these so
crawlers and the SPA stay aligned.

## Deployment

Pushes to `main` build the site into `dist/` and deploy that directory through
GitHub Pages using `.github/workflows/deploy.yml`. The custom domain is set by
`CNAME`.

The version the site advertises ("vX.Y.Z · current release") is never written
in the source. The deploy workflow reads the launcher repository's GitHub
*latest* release (`kon-218/ligand-x-launcher`, tag `launcher-vX.Y.Z`; drafts
and `-rc.N` prereleases are never "latest") and passes it to the build, which
inlines it into every page as `window.LIGANDX_RELEASE` and writes
`dist/release.json`. A production build refuses to run without it. Local and
pull-request builds show "Latest release" without a number; to preview a
specific one, run `LIGANDX_RELEASE_TAG=launcher-v0.1.5 npm run build`.
Download buttons already point at `releases/latest/download/…`.

A release reaches the site without a commit here: the workflow also runs
hourly and deploys only when the latest release differs from the live
`/release.json`. GitHub disables schedules in a public repository after 60
days without repository activity; re-enable the workflow in the Actions tab if
that happens, or run it by hand (`gh workflow run deploy.yml -R
kon-218/ligand-x.com`).

Every pull request runs the same `npm run build` (documentation check plus static pages) through
`.github/workflows/build.yml`, so a broken page fails before merge and the PR has a check to merge on.

After a production deployment that changes public pages, submit
`https://www.ligand-x.com/sitemap.xml` in Google Search Console and Bing
Webmaster Tools. For major changes, use URL Inspection to test the live
homepage and the three topic landings, then request indexing.

## Off-site SEO playbook

On-page landings only go so far for competitive head terms. Follow up outside
this repo:

1. **Search Console** — resubmit the sitemap after deploy; request indexing for
   `/molecular-docking/`, `/molecular-dynamics/`, `/docking-to-md/`, and
   `/docs/guides/docking/`.
2. **Launcher README** (`kon-218/ligand-x-launcher`) — lead with free docking +
   MD + docking-to-MD; link the three topic URLs above.
3. **Community answers** — reply to 5–10 high-intent Reddit / ResearchGate /
   Stack Exchange / Discord questions with honest comparisons and a link to
   `/docking-to-md/` (not spam).
4. **Citable artifact** — keep the Astex Vina/Vinardo benchmark current, or add
   a short docking→MD methods note researchers can cite.
5. **Directories** — list on relevant awesome-lists and university software
   catalogs where appropriate.
6. **Brand consistency** — keep `Ligand-X` / `Ligand X` / `LigandX` aligned
   (already in JSON-LD `alternateName`).

## Project tour and release journal

The tour in `ligand-x-assets/features.jsx` uses deterministic illustrative
records. Its compound IDs connect the examples across the page. The home viewer
uses the bundled Mol* renderer and 4W52 structure. The WebP fallback is a
transparent capture of that same viewer.

The static build compiles JSX with the existing vendored Babel package.
Keep script order in index.html and avoid duplicate top-level declarations.
Use `npm run dev` or serve dist after a build.

`npm run build` in GitHub Actions refreshes the stable launcher history.
For an explicit local update run `node scripts/history.js --refresh`.
The checked-in release dates keep local builds offline. Add curated titles and
summaries to scripts/history.js after verifying the public release notes.
Unrecognised stable releases link directly to the official notes.

The immersive opening uses the same Mol* capture through the scroll transition.
Choose Open 3D viewer to initialise the interactive viewer. The surrounding
workspace is an illustration. Regenerate the chain A figure with
`node scripts/structure-figure.js` after checking the bundled 4W52 PDB.
