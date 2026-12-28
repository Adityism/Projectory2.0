# Projectory Labs

The production site at https://www.projectorylabs.in runs as static pages. Vercel serves only the committed public directory. It contains the homepage, service pages, six projects, Labs, Insights, enquiry form, legal pages, sitemap, RSS feed and 404. The existing /tnc.html URL also works.

## Updating the site

Use Python 3.12 and a virtual environment. Edit source/studio/content.py, source/templates or source/assets. Export and commit both source and public. The export uses a temporary seeded database, never a preview database. Remove retired pages from public when taking them out of the sitemap.

```sh
python -m pip install -r source/requirements.txt
python source/export.py
python -m http.server 4117 --bind 127.0.0.1 --directory public
```

## Verification

These checks need Playwright for Node and Chromium. The contact test intercepts responses locally. It does not send a live enquiry.

```sh
node source/tools/pages.cjs http://127.0.0.1:4117
CHECK_URL=http://127.0.0.1:4117 node source/tools/browser.cjs
node source/tools/contact-test.cjs
```

## Operations

Formspree receives production enquiries. The contact form accepts a link to a brief. The team confirms calls directly. Google Analytics runs only on the production hosts. Analytics settings are in source/assets/analytics.js. Labs runs in the visitor's browser. The Django admin, worker, database, uploads and calendar are not deployed by this static configuration.

Keep production credentials and lead data outside this repository. To revert the redesign, revert the release commit on main. The previous site is available in the history at 88332da.
