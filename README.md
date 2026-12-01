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

The form posts to `/api/contact`, which emails each enquiry to **info@fullvolumelive.com** through [Resend](https://resend.com). One setting is needed under **Project → Settings → Environment Variables**, followed by a redeploy:

| Variable | Needed | Value |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | API key from Resend |
| `CONTACT_TO` | No | Overrides the inbox (comma-separate several). Defaults to `info@fullvolumelive.com` |
| `CONTACT_FROM` | No | Sender address. Defaults to Resend's shared test sender |

The default test sender only delivers to the address the Resend account was created with, so create the Resend account as `info@fullvolumelive.com`. For a proper sender, verify `fullvolumelive.com` in Resend and set `CONTACT_FROM` to something like `Full Volume <website@fullvolumelive.com>`.

Until `RESEND_API_KEY` is set, the endpoint returns 503 and the form asks the visitor to email info@fullvolumelive.com directly. Nothing is dropped silently.

## Content still to supply

The impact figures live in the `stats` block of `index.html`; edit `data-value`, `data-suffix` and the fallback text together.

- **Talent photos.** Photos live in `assets/img/talent/` (640×800 WebP). A card without an `<img>` shows initials instead; Pascal Siakam is still on initials because the supplied file was a watermarked preview. To add or swap a photo, put the file in that folder and make it the first child of the card's `.face__art`:
  `<img src="/assets/img/talent/pascal-siakam.webp" alt="Pascal Siakam" loading="lazy">`
  Use photos Full Volume owns or has licensed.
- **Project photography.** The six work cards use stock photos as stand-ins. Replace the files in `assets/img/` (`work-*.webp`, 1000×640) with real project images, then remove the "Representative imagery" line under the grid.
- **Partner logos.** Partners are set as type. Swap in official monochrome logos inside `.logos` when the files and permissions are in hand.
- **Social links.** None are on the page yet. Add them to the footer once the accounts exist.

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
