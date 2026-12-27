# Contributing

The most useful thing you can send is a report from your own area: a missing line, a wrong name, or cuts that don't match what really happened. Please leave out your bill's reference number, because issues are public. The 6-digit feeder code is fine. Corrections to the Urdu are welcome too.

## Changing the code

You need Node.js 22.19 or newer.

```bash
npm install
npm run dev
npm test
```

- Open an issue before starting anything large.
- There is no framework, build step or server, and the site has no runtime dependencies. Please keep it that way.
- Rules for searching and reading schedules belong in `public/lib.js`, with a test in `test/`.
- All text lives in `public/strings.js`, in both English and Urdu.
- Don't edit `public/feeders.json` by hand. Change `scripts/build-feeders.mjs` and run `npm run feeders`.
- Check page changes at phone width, in Urdu, and with the keyboard alone.
- Go easy on the PITC portal. It is a public service, so don't add bulk or background requests to it.
