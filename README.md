# Full Volume

One-page site for Full Volume, an independent creative agency (brand marketing, events and experiences, talent management).

Plain HTML, CSS and JavaScript with no build step. The enquiry form is handled by Web3Forms.

```
index.html              The page (all copy lives here)
content/events/         One JSON file per event
events/                 Generated events pages (do not edit by hand)
scripts/build-events.js Builds events/ from content/events/
docs/                   Google Apps Script for collecting signups in a Sheet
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

## Events

Every event uses the same template. An event is one JSON file in `content/events/`; the pages are generated from those files:

```bash
npm run build:events
```

That writes `events/index.html` (the listing at `/events`) and `events/<slug>.html` (each event at `/events/<slug>`). The generated files are committed, so Vercel still deploys with no build step.

**Add an event:** copy an existing file in `content/events/`, give it a new `slug` and content, run the command, commit. `sheheryar-munawar.json` is a multi-city tour with a ticket signup form; `mo-amer.json` is a single show with a live ticket link, a bio section and no form.

**Fields worth knowing:**

| Field | What it does |
| --- | --- |
| `poster` | The hero text, laid out like the event poster: `kicker` (the tour or event name, shown as a badge above the name), `overline`, `title`, `band` and `strap` |
| `image`, `imageSmall` | Hero photo (a portrait, about 1440 px wide) and a 960 px copy for phones, in `assets/img/events/`. While `null`, the hero shows the poster text on black |
| `imageFocusX` | Where the face sits across the photo, as a percentage from the left, so it lands in the centre of the hero |
| `imagePosition` | Which part of the photo the listing card keeps in frame, e.g. `center 30%` |
| `shareImage` | 1200×630 image for link previews |
| `partners`, `partnersLabel` | Logos shown in the hero under the strapline, with a label beside them such as "Sponsored by": each has a `name` and a `logo` (a white-on-transparent image). `showFullVolumeLogo` adds the Full Volume logo to the row |
| `tickets.url` | Set to the ticket page to make the main Buy tickets buttons go there. While `null`, they scroll to the form |
| `stops[].ticketUrl` | Per-city ticket link. While `null`, that city's button scrolls to the form with the city filled in |
| `stops[].venue` | Shown beside the date once set |
| `stops[].hidden` | `true` keeps the stop in the file but leaves it off the site: the dates list, the city picker and the stop count. Delete the line to show it again |
| `credits` | Smaller credits under the main logo row, each with a `label` (e.g. "Marketing partner"), `name` and `logo` |
| `heroStyle` | Leave unset for a portrait photo with the title drawn over it. Set to `cover` for a wide artwork that already contains the title; give `imageRatio` (height ÷ width) and the title is not drawn a second time |
| `imageSet` | For a `cover` hero: the same artwork at several widths (`src`, `width`), so sharp screens get a larger file. Export covers at roughly 3200 px wide |
| `accent`, `accentText` | Colour of the hero band and of the text on it |
| `cardImage` | Image for the listing card when the hero image would not crop well |
| `imageTop`, `imageTopMobile`, `imageZoom` | Fine-tune the hero photo: how far down it starts (as a fraction of its width) and how large it is |
| `bio` | Optional "about the talent" section with a photo: `eyebrow`, `heading`, `paragraphs`, `image` |
| `stops[].dateText`, `time`, `address` | Optional wording for the date, a show time, and a street address shown under the venue |
| `notes` | Optional sentences shown as one paragraph of small print under the dates (ticket terms, seating, a contact line). Email addresses become links |
| `form` | Set to `null` for an event with no form |
| `draft` | `true` keeps the page out of search engines and the sitemap |

One stop makes a single-date event (no city dropdown); several make a tour.

Each event page has one form, described by the `form` block in its data file (currently a ticket signup: first name, last name, email, phone, city). Optional fields appear when their label is set (`organisationLabel`, `messageLabel`), `sponsorLink` adds a link to the home page contact form, and `contactLine` adds a line of text followed by the contact email (`contactEmail`, which defaults to the site inbox).

**Where signups go.** By default the form emails each submission through Web3Forms, the same as the home page form. That is fine for enquiries but poor for collecting a list, and the free plan is capped at a few hundred emails a month. To collect signups as rows in a Google Sheet instead, follow the steps at the top of `docs/ticket-signups-sheet.gs`, then set `form.sheetUrl` in the event's data file and rebuild. With a sheet connected, signups go to the sheet and only fall back to email if the sheet cannot be reached.

Events is in the main menu and footer of every page. The header, mobile menu and footer of the events pages are generated to match the home page; if the home page menu changes, update `NAV`, `MENU` and `FOOT` at the top of `scripts/build-events.js` and rebuild. The build also rewrites `sitemap.xml` with every event that is not a draft.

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
