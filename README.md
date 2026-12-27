<h1><img src="public/favicon.svg" width="32" alt=""> Batti</h1>

**Search your area in Pakistan and see today's power cuts: when they happened, and what is planned next.** Free, with no ads and no account, in English and Urdu.

**[Open Batti](https://batti.opensprint.workers.dev)**

<img src="docs/area.jpg" width="640" alt="A feeder's day drawn as 24 matchsticks in an open matchbox. Burnt matches are hours without power.">

Each match is one hour. The burnt part is the time without power, a flame marks the hour you are in, and the strip underneath marks a planned cut.

## Use it

1. Type your area, such as `Gulberg`, `Kamoke` or `گلبرگ`.
2. Pick the line (called a *feeder*) that supplies your street.
3. Save it, or send it to your neighbours on WhatsApp. They open the link and see the same line.

Not sure which feeder is yours? Type the 14-digit reference number from your bill. It goes straight from your browser to the official portal and is not saved.

## Why not just use the official app?

The official plan is often wrong. Batti puts the plan next to what really happened and tells you when the two don't match.

## What it can't do

- **Karachi isn't covered.** K-Electric runs a separate system.
- **It shows today only.** The portal doesn't share tomorrow's plan with other websites.
- **A cut in progress may not show.** The portal usually adds a cut after it ends.
- **Area search is complete only for LESCO, GEPCO and IESCO** (4,419 feeders around Lahore, Gujranwala and Islamabad). Elsewhere it asks the portal, whose own search returns few results. A bill number is the surest way.
- **It works best from inside Pakistan.** The portal is reported to block some foreign connections.

## Run it yourself

You need [Node.js](https://nodejs.org) 22.19 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:8788. `public/` is a plain static site, so any static host works. `npm run deploy` publishes it to Cloudflare.

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run feeders -- --fresh` | Rebuilds the area list from the companies' published schedules |

## How it works

There is no server and no tracking. Your browser asks the [PITC load management portal](https://ccms.pitc.com.pk/FeederDetails) directly. That address is public but undocumented, so it could change without notice. Feeder names come from schedules published by [LESCO](https://www.lesco.gov.pk/LoadSheddingShutdownSchedule), [GEPCO](https://www.gepco.com.pk/ElectricLoad.aspx) and [IESCO](https://iesco.com.pk/load-shedding).

Batti is independent. It is not run or endorsed by PITC or any power company.

## Licence

[MIT](LICENSE). The fonts, Rakkas, Anek Latin and Noto Nastaliq Urdu, use the [SIL Open Font License](public/fonts/OFL.txt).
