# Projectory Labs

The production site at https://www.projectorylabs.in runs as static pages. Vercel serves only the committed public directory. It contains the homepage, service pages, six Projectory editions and four earlier projects, Labs, Insights, enquiry form, legal pages, sitemap, RSS feed and 404. The existing /tnc.html URL also works.

## Updating the site

Use Python 3.12 and a virtual environment. Edit source/studio/content.py, source/templates or source/assets. Export and commit both source and public. The export uses a temporary seeded database, never a preview database. Remove retired pages from public when taking them out of the sitemap.

```sh
python -m pip install -r source/requirements.txt
python source/export.py
python -m http.server 4117 --bind 127.0.0.1 --directory public
```

## Images

Article, About and Careers graphics are drawn by `node source/tools/art.cjs`. Cropped project previews and smaller home page photographs are cut from the originals by `python source/tools/images.py`. Run the matching script after changing a drawing or a source image, then export.

Exported assets carry a release version (`?v=`). vercel.json lets browsers keep versioned files for a year, so always export before committing.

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

## Projectory editions

The six interactive apps under source/assets/studies extend the public/projectory modules in https://github.com/Adityism/projectory-source-archives at bcb62e2. The source ZIPs retain upstream licences. Source references are kept in source/studio/editions.py. The public site links to interactive features. Chronex and InstaAuto have since been revised for the site. The modules have no live account integration. Refresh screenshots with node source/tools/studies.cjs after starting the static server. Pass an output directory as the second argument to save PNGs.

Custom screens were captured from those modules. Original comparison images for Forward, Chronex, InstaAuto and Pocketwatch were captured from their public demos. FreeFrame and Tallyo comparison images come from the upstream repositories (docs/images/review-player.png and docs/screenshots/editor.png). Product names and images are used for reference. Module photography sources and font notices are bundled with each module.

Additional photography from Unsplash under https://unsplash.com/license

- ride https://images.unsplash.com/photo-1558980664-10e7170b5df9
- office https://images.unsplash.com/photo-1497366811353-6870744d04b2
- city https://images.unsplash.com/photo-1486406146926-c627a92ad1ab
- watch https://images.unsplash.com/photo-1523275335684-37898b6baf30
- chip https://images.unsplash.com/photo-1518770660439-4636190af475
- road https://images.unsplash.com/photo-1500530855697-b586d89ba3ee
- desk https://images.unsplash.com/photo-1497215728101-856f4ea42174
- camera https://images.unsplash.com/photo-1516035069371-29a1b244cc32
- edits https://images.unsplash.com/photo-1523726491678-bf852e717f6a
- deskwork https://images.unsplash.com/photo-1516321318423-f06f85e504b3
- index https://images.unsplash.com/photo-1516979187457-637abb4f9353
- sales https://images.unsplash.com/photo-1497366858526-0766cadbe8fa
- catalogue https://images.unsplash.com/photo-1502920917128-1aa500764cbd
- pipeline https://images.unsplash.com/photo-1531403009284-440f080d1e12
- garage https://images.unsplash.com/photo-1486262715619-67b85e0b08d3
- records https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1
- review https://images.unsplash.com/photo-1517245386807-bb43f82c33c4
- studio https://images.unsplash.com/photo-1524758631624-e2822e304c36
