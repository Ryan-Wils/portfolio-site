# Ryan Wilson: portfolio

Source for [ryanwilson.co.uk](https://ryanwilson.co.uk). Angular 22, TypeScript and SCSS, prerendered to static HTML and hosted on Netlify.

This is a public snapshot of a private working repository, so it has a short commit history. The CV file is left out because it is a personal document, so the CV links only work on the live site.

## Run it

Needs the Node version in `.nvmrc`.

```sh
npm ci
npm start
```

Then open http://localhost:4200.

| Command            | What it does                                                 |
| ------------------ | ------------------------------------------------------------ |
| `npm run build`    | Builds the site and adds the script policy to each page      |
| `npm test`         | Unit tests, with Vitest                                      |
| `npm run test:e2e` | Browser and accessibility tests against the production build |
| `npm run lint`     | ESLint, including Angular's template accessibility rules     |
| `npm run check`    | Everything above, plus formatting                            |

The browser tests use installed Chrome. Set `BROWSER_PATH` to use a different Chromium.

## Where things are

- `src/app/about`, `work`, `experience` and `contact`: one folder per page section
- `src/app/work/projects.ts` and `src/app/experience/jobs.ts`: the content
- `src/app/shared`: signal helpers for media queries and the section being read, plus the external link component
- `public/assets/images`: each picture at the widths `ngSrcset` asks for, named `<name>-<width>.avif`
- `scripts/add-csp.mjs`: hashes Angular's inline scripts into a strict Content Security Policy
- `netlify.toml`: build settings, security headers and caching

## How it works

- **Signals and no Zone.js.** Components keep their state in signals and use the default `OnPush` change detection.
- **Prerendered, then hydrated.** The full page is readable before any JavaScript runs.
- **No animation library.** The opening is CSS, the photo drift is a scroll-driven animation, and switching project uses the View Transitions API. All of it is off for people who prefer reduced motion.
- **No tracking.** The page makes no third-party requests, and a browser test checks that it stays that way.
- **Accessible.** Tabs follow the ARIA pattern with arrow keys, Home and End. The dialog is a native `<dialog>` that returns focus to the button that opened it. Tests run axe against WCAG 2.2 AA.
