# Full Volume

One-page site for Full Volume, an independent creative agency (brand marketing, events and experiences, talent management).

Plain HTML, CSS and JavaScript with no build step. The enquiry form is handled by Web3Forms.

```
index.html              The page (all copy lives here)
events.html             Events page, served at /events (tour dates and ticket-alert signup)
assets/css/styles.css   Styles
assets/js/main.js       Menu, work filter, talent carousel, stats, form
assets/img/             Photography (WebP) and the social share image
assets/img/logo/        Logo files: on-dark, on-light, black and white versions
assets/fonts/           Inter and Inter Tight, self-hosted (SIL Open Font License)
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

### Enquiry form

The form posts straight from the browser to [Web3Forms](https://web3forms.com), which emails each enquiry to the inbox registered for the access key. There is no server code and nothing to configure in Vercel.

- The access key is the hidden `access_key` field in the form in `index.html`. It is a public key by design.
- To change the receiving inbox, create a new key at web3forms.com for that address and replace the value.
- If a submission fails, the form asks the visitor to email info@fullvolumelive.com instead.

## Events page

`events.html` is served at `/events` and is currently the landing page for *Kahani Ke Peechay with Sheheryar Munawar* (North America tour, 22 to 31 January 2027).

- **Tour dates:** each stop is one `<li class="stop">`. When a city goes on sale, change that row's `Buy tickets` link from `#tickets` to the Eventbrite URL. Once every city is on sale, point the header and hero `Buy tickets` buttons at Eventbrite too and remove the signup section.
- **Ticket signup, sponsor and media forms:** both post to Web3Forms with the same access key as the home page enquiry form, with different subject lines so they can be told apart in the inbox.
- **Poster:** the panel in the hero is type only. To use an approved photo or poster, replace the `.poster` block with an `<img>`.

The page is a draft: it carries a `noindex` tag and is not linked from the home page. To publish it, remove the `robots` meta tag in `events.html`, add an Events link to the menus in `index.html`, and add the URL to `sitemap.xml`.

## Content still to supply

The impact figures live in the `stats` block of `index.html`; edit `data-value`, `data-suffix` and the fallback text together.

- **Talent photos.** Photos live in `assets/img/talent/` (640×800 WebP). A card without an `<img>` shows initials instead. To add or swap a photo, put the file in that folder and make it the first child of the card's `.face__art`:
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
