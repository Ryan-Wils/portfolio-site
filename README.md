# Ryan Wilson: portfolio

Source for [ryanwilson.co.uk](https://ryanwilson.co.uk), built with Angular 19, TypeScript and SCSS.

This is a public snapshot of a private working repository, so it has a short commit history. Visitor tracking and the CV file are left out.

## Run it

```sh
npm ci
npm start
```

Open http://localhost:4200. `npm run build` writes the static site to `dist/rw-website/browser`.

The CV links expect `src/assets/Ryan-Wilson-Resume.docx`, which Git ignores because it contains contact details.

## Where things are

- `src/app/data/projects.data.ts`: project content
- `src/app/components/projects`: tabs, keyboard navigation and the screenshot dialog
- `src/app/components/experience`: work history, using native disclosures
- `src/styles`: shared colour, type and layout tokens
- `tests/portfolio.spec.ts`: Playwright tests

## Notes

- [GSAP](https://gsap.com/) runs the motion, which respects reduced-motion preferences.
- Project tabs support arrow keys, Home and End. The dialog closes with Escape and returns focus to the button that opened it.
- The tests cover layout from 320 to 1440px, keyboard access and automated accessibility checks.

```sh
npx playwright install chromium
npm run test:portfolio
```
