# Portfolio

Personal site of [Tom B.](https://github.com/t-aize), drawn like a record: a cover with the projects pressed on it, the projects with their architecture and their code, who makes them, and the contact. It also holds his technology watch for the BTS SIO, his CV (a page, and a PDF printed from that page), a page for the music he listens to and a legal notice. French and English, static, no tracker.

**Live:** [thisistom.dev](https://thisistom.dev)

[![CI](https://github.com/t-aize/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/t-aize/portfolio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/runtime-Bun-black?logo=bun)](https://bun.sh)

## Tech stack

- [Bun](https://bun.com) as package manager, runtime, test runner (`bun test`), formatter (`bun fmt`), type checker (`bun check`) and linter (`bun lint`)
- [TanStack Start](https://tanstack.com/start) (React 19, TanStack Router, file-based routing, static prerendering of every page in both languages)
- [Vite 8](https://vite.dev) with the [React Compiler](https://react.dev/learn/react-compiler)
- [Tailwind CSS v4](https://tailwindcss.com)
- [TypeScript 7](https://www.typescriptlang.org)
- [Lucide](https://lucide.dev) for the icons, except the logos of LinkedIn and GitHub (`src/components/icons.tsx`)
- [Motion](https://motion.dev) for what a hand moves: the record and its arm, the sleeves, the notes, the drawings, the paper plane

What arrives and what scrolls is CSS (View Transitions, scroll-driven animations), and the background is one hand-written WebGL2 shader. No 3D.

## Getting started

Prerequisite: [Bun](https://bun.sh) >= 1.5.0.

```sh
bun install
bun run dev
```

## Scripts

| Script                  | Description                                                   |
| ----------------------- | ------------------------------------------------------------- |
| `bun run dev`           | Start the development server                                  |
| `bun run build`         | Build the static site into `dist/client`                      |
| `bun run preview`       | Preview the production build                                  |
| `bun run analyze`       | Build and write a bundle treemap to `dist/stats.html`         |
| `bun run lint`          | Lint the code                                                 |
| `bun run lint:fix`      | Lint and apply fixes                                          |
| `bun run format`        | Format the code                                               |
| `bun run format:check`  | Check formatting                                              |
| `bun run typecheck`     | Type-check the project                                        |
| `bun run test`          | Run the tests                                                 |
| `bun run check`         | Run format check, lint, typecheck and tests                   |
| `bun run test:watch`    | Run the tests in watch mode                                   |
| `bun run test:coverage` | Run the tests with coverage                                   |
| `bun run fonts:subset`  | Rebuild the Japanese subset font from the strings of the site |
| `bun run covers:fetch`  | Download the covers of the releases of the Listening page     |
| `bun run icons`         | Redraw the icons, the manifest and the social images          |
| `bun run cv:pdf`        | Build the site, then print the CV to PDF in both languages    |
| `bun run audit`         | Check the dependencies against known vulnerabilities          |
| `bun run deps:check`    | List dependency updates (taze, majors too)                    |
| `bun run deps:update`   | Apply every dependency update                                 |

Git hooks are managed by [Husky](https://typicode.github.io/husky): on commit, staged files are formatted (`bun fmt --staged`) and linted (`bun lint --staged`). No lint-staged needed.

## Project structure

```text
src/routes       File-based routes, kept thin: params, <head>, and one page component
src/pages        One component per page (home, project, listening, CV, colophon)
src/features     The parts with behaviour: backdrop, cover, tracklist, figures,
                 architecture, annotations, liner-notes, listening, side-flip, cv
src/components   The frame shared by every page: shell, spine, footer, headings
src/content      Everything that is written: dictionaries (fr, en), projects, profile,
                 CV, releases, notes in the margins, Japanese vocabulary, list of pages
src/design       Tokens, base styles, motion, objects, fonts, tempo and easings
src/motion       Motion helpers without UI: reveals, view transitions, springs, follow
src/lib          Locale, SEO, small typed helpers
src/hooks        React hooks
scripts          Build-time scripts (font subset, cover fetch, icons, CSP, PDF of the CV)
public           Static assets: record covers, icons, the PDF files of the CV
tests            Tests and helpers, mirroring src (bun test + happy-dom)
```

## Design notes

Every module starts with a comment that explains why it exists. The short version:

- The home page is the whole read, and there is no header. The only fixed element is the spine, a narrow band of paper on the left edge inspired by the obi (帯) of Japanese records. It lists the four stops, marks the current one and holds the language and theme controls. It is deliberately quiet: the same paper as the page, one shade deeper.
- The light theme is side A (A面) and the dark theme is side B (B面). The site follows the system until the visitor flips the record, and the choice is kept in `localStorage`.
- Every duration is a note value of a single tempo (`src/design/tempo.ts`, mirrored in `src/design/tokens.css`), and every curve is one of three (`src/design/easings.ts`). Tests fail if code and stylesheet drift apart.
- Nothing covers the page while it loads. Its parts come in one after the other from the first paint (section 1 of `src/design/motion.css`), in about two seconds. A page reloaded in the middle of its scroll does not arrive again, and neither does it for crawlers, visitors without JavaScript or visitors who asked for reduced motion.
- The cover holds a record with the projects pressed on it (`src/features/cover`), flat, in SVG. It turns by itself, can be turned and thrown by hand, the arm goes to the project that is pointed at, a press opens it, and a press on the label changes side. It illustrates the catalogue under it, which holds every link, so it is hidden from assistive technology.
- What a hurried visitor needs comes first: the first screen says what Tom builds and with what, and links to the projects, to GitHub and to the CV. In the list, every public project links to its code, and a private one says that it is private. The music has a page of its own (`/listening`), so it never stands between the work and the contact.
- A project page tells the problem, what was built, the architecture, the choices with what they cost, the hard part and the results (`src/content/projects`, shapes in `src/content/schema.ts`). The architecture is laid out in CSS from data (`src/features/architecture`), so its text stays readable on a phone. Every number comes from the repository of the project, and the text says how it was measured. Public projects also name the files to open first.
- ODM is confidential: its page stays at the level of the stack, the scale and the main decisions. Nothing on its network, its security, its load tests or its detection thresholds goes there.
- Each project has a demonstration (`src/features/figures`): a small thing to handle that shows one idea of the project, with made-up data, and that says so. None shows a private product or a real network.
- Some words carry a note (`src/features/annotations`, texts in `src/content/annotations.ts`): a pencil mark drawn on the text, and a bubble on hover, focus or tap. The word is a real button and stays part of its sentence.
- Two kinds of movement, two tools. What plays by itself follows the tempo below and is written in CSS. What answers a hand depends on how fast the hand was: it uses Motion, with one of the springs of `src/motion/springs.ts`.
- Further down, each part of the page comes in once, the first time it is scrolled into view (`src/motion/reveal.ts`). Headings, text, rows and records each have their own gesture. What is already on screen when the page loads never animates.
- The background is two WebGL2 fragment shaders (`src/features/backdrop`), loaded after the page is interactive and paused when the tab is hidden: a soft field drawn small, then the paper at the resolution of the screen. Its random numbers are integers, so every graphics chip draws the same picture. Without WebGL or with reduced motion, a CSS gradient stays.
- The music of the Listening page is a pile of sleeves to go through by hand and the same releases as a list (`src/features/listening`). The list is made of native `<details>`, so it works with a keyboard and without JavaScript. It is a way of showing music and nothing more: Tom listens to these tracks, he does not own the discs, and the copy never says he does. The covers are the official artwork. What is said about each release (label, date, who made it) is sourced next to it in `src/content/listening.ts`.
- The contact section lists e-mail, LinkedIn and GitHub as plain links, each with an icon. The address is not disguised: `src/components/contact-channels.tsx` says why.
- The CV is one sheet of A4 drawn from typed content (`src/content/cv.ts`, `src/features/cv`, `src/design/cv.css`), always in the colours of side A. The same component is the page `/cv`, the preview window opened from the contact section (a native modal `<dialog>`, loaded on demand) and the source of the PDF files. Every length on the sheet is a fraction of its width, so it is the same document at any size; on a phone it becomes a plain column of text instead of a shrunken page.
- Everything is in the prerendered HTML. Styles that hide something until it animates only apply once a script has run and motion is allowed.
- Japanese is used in small doses. Every Japanese string lives in `src/content/japanese.ts` (plus the official titles in `src/content/listening.ts`), is rendered with `lang="ja"`, and only those glyphs are shipped.
- The copy avoids the punctuation that marks machine-written text (em dashes, arrows, decorative dots). `tests/content/punctuation.test.tsx` fails if one comes back.

### Adding a release to the Listening page

1. Find the release on Apple Music and copy the number at the end of its URL.
2. Add one entry to `releases` in `src/content/listening.ts` (title, artist, year, `appleId`, label, day of release, a colour, a note and a sourced fact in French and English).
3. Run `bun run covers:fetch`. The cover is downloaded to `public/covers`, and the tests check that the year matches the official release date.
4. If the release has a Japanese title, also run `bun run fonts:subset`.

### Updating the CV

1. Edit `src/content/cv.ts` (the text, in French and English) or `src/design/cv.css` (the look). The dates and the project names come from `profile.ts` and the catalogue.
2. Run `bun run cv:pdf`. It builds the site, opens `/cv` and `/en/cv` in the Chrome or Edge installed on the machine (headless, through the DevTools Protocol, without Puppeteer), and writes `public/cv/tom-bialecki-cv-fr.pdf` and `-en.pdf`. It refuses to write a sheet that overflows its page. Set `CV_BROWSER` if the browser is somewhere unusual.
3. Commit the two files and `src/content/cv-manifest.json`. The host and the CI never need a browser: they copy `public/`. A test compares the fingerprint in the manifest with the sources and fails when the CV changed without being printed again.

To add a portrait, save it in `public/cv/` and fill the `photo` field of `src/content/cv.ts`. Without that field the sheet draws nothing in its place.

The PDF files hold real text (selectable, tagged for screen readers), embedded fonts and working links. The site sets its text in variable fonts, which Chromium can only put in a PDF as drawings of letters, so the script cuts static faces out of the same font files for the time of the print.

### Album artwork

Album artwork © the respective labels and artists, shown for commentary; removed on request. The covers are the official images, fetched unmodified through the public iTunes Search API; each record is credited and links to its release. No audio is hosted or embedded. The MIT licence of this repository covers the code, not the files in `public/covers`.

## Security

The site is static: no application server, no database, no form, no third-party request. What is left to harden is what the browser is allowed to do with the pages.

- **Content Security Policy.** Each page allows nothing by default, then scripts, styles, fonts and images from its own origin only, and no connection at all. The inline scripts (the boot script and the ones TanStack Start writes for hydration) are allowed one by one by their SHA-256 hash, never with `'unsafe-inline'`. Their text changes with every build, so `scripts/csp.ts` computes the hashes at the end of `bun run build`, writes them into each page as a `<meta>`, then reads every page again and fails the build if anything would be refused. A nonce was not an option: it needs a server answering each request. `style` attributes are allowed (`style-src-attr`), because the pages carry many and they cannot load anything; `<style>` elements are not.
- **Headers** (`vercel.json`). A second policy carries what a `<meta>` cannot: `frame-ancestors 'none'`, with `X-Frame-Options: DENY` for older browsers. Then `Strict-Transport-Security` (two years, subdomains included), `X-Content-Type-Options`, `Referrer-Policy`, a `Permissions-Policy` that turns off every device feature, `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy` (`same-origin`, except the social images, which other sites must be able to show).
- **HSTS preload** needs nothing here. The whole `.dev` top-level domain is on the preload list of the browsers, so `thisistom.dev` and its subdomains are HTTPS-only before the first request. The header stays as it is, without `preload`: it covers the clients that do not ship that list.
- **Subresource Integrity** does not apply: every script and stylesheet comes from the same origin and the same deployment as the page that loads it, so there is no third party whose file could change.
- **Trusted Types** are not enforced. The code of the site has no HTML sink (a test checks that the reviewed boot script is the only use of `dangerouslySetInnerHTML`), but React and the router create elements in ways a `require-trusted-types-for` policy would refuse or would need a pass-through policy for, which protects nothing.
- **Contact details.** The e-mail address, the LinkedIn profile and the full name on the CV are published on purpose. The address appears once per page, as a plain `mailto:` link, and in no metadata.
- **Input.** The only input the site reads is its own storage: the side of the record and whether the page was scrolled. Both are compared to known values, and never written to the page as markup. Outbound links carry `rel="noopener noreferrer"`.
- **Supply chain.** Dependencies are pinned to exact versions, installed from a frozen lockfile, and no package is allowed to run an install script (`trustedDependencies` is an empty list, which also turns off Bun's default allowance). CI runs `bun audit`, CodeQL and GitHub's dependency review.
- **Reporting.** `/.well-known/security.txt` (RFC 9116) points to GitHub's private vulnerability reporting. Its `Expires` date has to be renewed once a year, and a test fails when it has passed.

## Deployment

The site is static: `bun run build` writes it to `dist/client`, with a sitemap and one HTML file per page and language. `vercel.json` configures Vercel to serve that folder with clean URLs and long-lived caching for hashed assets. The canonical origin is set in `src/content/site.ts`.

## License

Released under the [MIT License](LICENSE).
