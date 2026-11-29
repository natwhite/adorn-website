# adorn-website

The website for [adorn](https://github.com/natwhite/adorn), served at **https://adorn-ts.dev**.

Plain static HTML, CSS and JS in `public/`, with no framework and no build step to serve it.

| Page | What it is |
| --- | --- |
| `public/index.html` | Overview: hero, why, tests from the contract (fuzzing and contract diff), how it works, playground signpost, OpenAI evidence, functional surface, stateful DbC, honest status, learn |
| `public/playground.html` | A StackBlitz sandbox that installs `adorn` from npm and runs the real decorator API in a Node toolchain |
| `public/architecture.html` | Design rules, the record/install/project trick, bands and blame, trust, projection rules, strict mode, privacy, observability, testing, contract diff, deliberate boundaries |
| `public/reference.html` | Getting started, constraint vocabulary, markers, conditions, values, signatures, projections, config, CLI, add-ons, contract diff, gotchas, and a searchable API index |

## The no-drift rule, applied to the site

- **The playground runs the real library.** `public/playground.html` embeds a StackBlitz sandbox (project
  files defined in `public/playground.js`) that does `npm i adorn@<version>`, so the schema and verdict in the
  browser come from the published package itself. Bump the pinned version in `playground.js` on a release.
- **Homepage outputs come from the real library.** `npm run snippets` runs `scripts/snippets.ts` with adorn's
  own ts-node and writes `public/assets/snippets.json`, the hero artifacts and the testing section's fuzz reports and
  contract diff included. Paste any changed output into `index.html`.
- **The API index is checked.** `npm run check` fails if `public/reference-data.js` is missing a runtime export
  of `adorn` or any of its subpaths (`adorn/schema`, `adorn/introspection`, `adorn/observe`, `adorn/privacy`,
  `adorn/test`, `adorn/otel`), or names something that no longer exists.

## Working on it

```bash
npm install              # esbuild only
(cd ../adorn && npm run build)
npm run check            # reference index vs. the real exports
npm run serve            # http://localhost:3000
```

`npm run check` and `npm run snippets` assume the library is checked out next to this repo at `../adorn`
(set `ADORN_DIR` to point elsewhere). The playground needs neither: it loads `adorn` from npm in StackBlitz.

## Deploying (Cloudflare Workers static assets)

Cloudflare now routes new Pages projects through Workers, so this uses a Worker with static assets
(`wrangler.jsonc`, no Worker code). It's live at https://adorn-ts.dev, with `www.adorn-ts.dev` attached too.

One-time setup:

1. `npx wrangler login`
2. Add `adorn-ts.dev` to Cloudflare and point the registrar's nameservers at the two Cloudflare gives you.
3. `npm run deploy`. The `routes` in `wrangler.jsonc` attach `adorn-ts.dev` and `www` as custom domains,
   with DNS records and certificates managed by Cloudflare. Setting routes also turns off the `workers.dev` URL.

After that, every deploy is:

```bash
npm run deploy           # runs the check, then uploads public/
```

`public/_headers` sets a few security headers. The social card is rendered from `scripts/social-card.html`;
the command to re-render it is in that file.

## License

MIT, the same as adorn.
