# Chandan Garg

Personal portfolio covering The Punjab Index, public policy, behavioural finance and professional experience.

## Site

The entire public website lives in `docs/`. There is no server component, build step, or external database. Open `docs/index.html` locally or serve the directory using `python3 -m http.server 3000 --directory docs`.

- Edit the introduction, projects and experience in `docs/index.html`.
- The layout, colours and typography are in `docs/style.css`.
- Project dialogs, gallery controls and election comparisons are in `docs/site.js`.
- The chart uses `docs/margins.js`. Keep the downloadable `docs/margins.csv` in sync with it.

## Data and assets

The election comparison covers the 2012, 2017 and 2022 Punjab Assembly elections. It uses winning margins in votes from [The Punjab Index](https://the-punjab-index.cg1.workers.dev/en/atlas.html). See the constituency pages for sources, including TCPD Indian Elections Data at Ashoka University.

The Punjab Index logo and sharing image come from the project’s public website. The other illustrations are AI-generated. The DM Sans and Newsreader licences are included beside the font files.

## Publishing

Keep the repository private. If GitHub Pages is available for private repositories on this account, use **Settings → Pages → Deploy from a branch → main → /docs**. The website and every published asset are public. If private-repository Pages is unavailable, retain the current host. The repository can still store a private copy of the site.

Keep original documents, unpublished data, credentials and configuration outside the published directory. The Punjab Index is maintained separately.
