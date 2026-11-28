# AgroQoru

AgroQoru is a bilingual website for an independent social and environmental initiative in Azerbaijan. It describes fieldwork on traditional chestnut storage, research questions for apples, and planned farmer outreach.

The site uses pre-rendered HTML, CSS and browser JavaScript. The build uses Node.js with no npm dependencies. English lives at the site root and Azerbaijani at `/az/`. Both languages work as independent, indexable pages.

## Preview and check

Open `dist/index.html` from the website archive for a direct preview, or run the commands below with Node.js 20 or later. The server prints the preview URL.

```sh
npm run build
npm run check
npm run dev
```

Visit `http://127.0.0.1:4173/`. The check validates both languages, section links, image derivatives, and the SHA-256 checksums of originals when they are available.

## Publish to GitHub Pages

1. Create or open the intended GitHub repository. Extract the website archive and commit its source, including the `.github` directory, to the `main` branch.
2. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
3. Push to `main` or run **Deploy AgroQoru to GitHub Pages** from the Actions tab. The workflow builds, checks and uploads `dist/`. It uses the repository’s Pages URL for canonical and social-sharing metadata.
4. For other hosts, set `SITE_URL` at build time or edit `siteUrl` in `content/project.mjs`. Upload the resulting `dist/` directory.

[GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Edit content

| File | Contents |
| --- | --- |
| `content/en.mjs` and `content/az.mjs` | Translated headings, copy, interface labels and founder biography |
| `content/project.mjs` | Founder name and optional localised overrides, contact settings, crops, outreach, findings, resources and verified impact |
| `content/photos.mjs` | Photo IDs, categories, cropping positions, captions, alt text and gallery order |
| `content/photo-assets.json` | Available WebP variants for each photo ID, generated for the current PDF |
| `content/photo-pages.json` | PDF page mapping used by the photo import script |
| `scripts/render.mjs` | Shared section, card, record and page templates |
| `public/site.css` and `public/site.js` | Design and browser interactions |

Edit both translations together and run `npm run build` and `npm run check`. Update the founder name in `content/project.mjs`. Add `name`, `role` or `bio` to the corresponding founder locale in that file to override the default. Update any photo captions that reference a name directly. Keep completed work and intended outcomes accurate in both versions.

## Add or update photographs

The separate originals archive holds all 32 embedded JPEG streams exactly as stored in the supplied PDF, plus a page inventory and checksums. The website archive ships smaller, responsive WebP derivatives of the selected pages. The build deploys only the web copies.

- For an additional photograph, retain its original separately. Export web sizes around 480, 900 and 1440 pixels wide without enlarging the source. Save the derivatives in `public/photos/`.
- Add an entry to `content/photo-assets.json` keyed by your new photo ID. Each `variants` entry contains a relative `file` such as `photos/your-photo-900.webp` and its actual `width` and `height`.
- Add the same ID to `content/photos.mjs` with an original description and caption in each language. Add it to the gallery array or reference it from an outreach event or crop. To change the hero or founder photo, keep the `hero` or `founder` ID and update its asset and labels. Replace `public/photos/social-card.jpg` when changing the hero.
- To repeat the original PDF import, install Python 3, Pillow and pypdf and run `python scripts/import-photos.py path/to/fieldwork.pdf`. This copies each JPEG stream into `originals/` and then creates the separate web images. Export manual additions before regenerating and merge their manifest entries after import.

## Add outreach, methods, findings and resources

Add an object to the corresponding array in `content/project.mjs`. Keep a draft out of public builds with `published: false`. When an item is ready, complete both translations and set `published: true`. Optional fields can be left out.

| Array | Shared fields | Fields within each `en` and `az` |
| --- | --- | --- |
| `outreach` | `date` as YYYY-MM-DD, `participants` as a verified count, `photos` as photo IDs, `materials` as linked resources | `title`, `location`, `summary`, optional authorised `feedback` |
| `crops` | `photo` as a photo ID or `illustration` as a path under `public/` | `title`, `status`, `body`, optional `detail`, `extra` and `caution` |
| `findings` | Optional `source: { url, en, az }` with translated link labels | `title`, `summary` |
| `metrics` | `value`, `verified: true` | `label`, optional `context` such as measurement period or source |
| `resources` | `url` | `title` |

Inside an event, each `materials` item uses the same URL and title fields as a top-level resource. Event dates, participant counts, photos, materials and feedback appear only when supplied. Documented observations and future research have different status labels.

## Configure contact and sharing

- Enter a real project email in `project.contact.email` to show it publicly and enable a validated mail draft. The visitor reviews and sends the draft in their email app.
- To send directly from the site, set `project.contact.endpoint` to your public HTTPS service. It must accept JSON with `name`, `email`, `topic` and `message`, permit your site origin via CORS, and return HTTP 204 or successful JSON containing `{"ok":true}` only after accepting the message. Validate and rate-limit requests on the server. Keep service secrets server-side.
- To show social links, add `{ url, en, az }` entries with verified profile links. If both delivery settings are blank, the form validates the fields and reports setup status without sending anything.
- For a public launch, rebuild with the final `SITE_URL` for the sitemap, alternate-language URLs and social photo metadata.

## Continue in ChatGPT Work

Reopen the AgroQoru Site or attach the latest website ZIP and request a focused change. For outreach photos, include the event dates, locations, captions, confirmed participant counts you want to publish and any relevant resources. New records fit the existing templates. Keep the originals outside the public web directory.

