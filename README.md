# Full Volume

One-page site for Full Volume, an independent creative agency (brand marketing, events and experiences, talent management).

Plain HTML, CSS and JavaScript with no build step, plus one small Vercel function for the enquiry form.

```
index.html              The page (all copy lives here)
assets/css/styles.css   Styles
assets/js/main.js       Menu, work filter, talent carousel, stats, form
assets/img/             Photography (WebP) and the social share image
assets/fonts/           Inter and Inter Tight, self-hosted (SIL Open Font License)
api/contact.js          Enquiry form endpoint (sends email through Resend)
vercel.json             Caching and security headers
scripts/dev-server.js   Local preview server
```

## Preview locally

```bash
npm run dev
```

Then open http://localhost:3000. Needs Node 20 or newer; there is nothing to install.

## Deploy to Vercel

1. Go to https://vercel.com/new and import the `TeamPixel8/full-volume` repository.
2. Leave the framework preset on **Other** and the build settings empty. There is no build.
3. Deploy. Every push to the production branch redeploys.

### Connect the enquiry form

The form posts to `/api/contact`, which emails each enquiry through [Resend](https://resend.com). Add these under **Project → Settings → Environment Variables**, then redeploy:

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | API key from Resend |
| `CONTACT_TO` | Inbox that should receive enquiries (comma-separate several) |
| `CONTACT_FROM` | A sender on a domain verified in Resend, e.g. `Full Volume <hello@yourdomain.com>` |

Until all three are set, the endpoint returns 503 and the form tells the visitor it could not send. Nothing is dropped silently.

## Content still to supply

These are marked on the page exactly as they were in the approved concept.

- **Impact figures.** In `index.html`, find the `stats` block and set `data-value` (and `data-suffix`) on each figure, for example `data-value="120" data-suffix="+"`. The numbers count up on scroll and the "Verified figures to be added" line hides itself once all four are set.
- **Talent photos.** Each card shows initials until a photo is added. Put an image in `assets/img/talent/` and add it as the first child of that card's `.face__art`:
  `<img src="/assets/img/talent/khabib-nurmagomedov.webp" alt="Khabib Nurmagomedov" loading="lazy">`
  Use photos Full Volume owns or has licensed.
- **Project photography.** The six work cards use stock photos as stand-ins. Replace the files in `assets/img/` (`work-*.webp`, 1000×640) with real project images, then remove the "Representative imagery" line under the grid.
- **Partner logos.** Partners are set as type. Swap in official monochrome logos inside `.logos` when the files and permissions are in hand.
- **Social links and contact details.** None are on the page yet. Add them to the footer once the accounts exist.

## Photo credits

All photography is from [Unsplash](https://unsplash.com/license) (free for commercial use, no attribution required). Source photo IDs, for reference:

| File | Unsplash photo ID |
| --- | --- |
| `hero-*.webp`, `og.jpg` | `1470229722913-7c0e2dbbafd3` |
| `about-*.webp` | `1524368535928-5b5e00ddc76b` |
| `stats-*.webp` | `1501386761578-eac5c94b800a` |
| `work-live-1000.webp` | `1540039155733-5bb30b53aa14` |
| `work-campaigns-1000.webp` | `1485846234645-a62644f84728` |
| `work-talent-1000.webp` | `1504450758481-7338eba7524a` |
| `work-exclusive-1000.webp` | `1519167758481-83f550bb49b3` |
| `work-brand-1000.webp` | `1561070791-2526d30994b5` |
| `work-tours-1000.webp` | `1436491865332-7a61a109cc05` |
