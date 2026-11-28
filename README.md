# Skills Baseline

High-fidelity clones of pages from [Google Skills](https://www.skills.google). We use them as a baseline for prototyping: each clone looks and behaves like the live page, so changes can be tried out on a realistic copy.

## Folders

```
Skills Baseline/
├── Current Snapshots/   Reference pages saved from Chrome (source of truth, don't edit)
├── Playgrounds/         One editable clone per snapshot page, plus shared/
└── why/                 Records of the decisions behind how the clones are built
```

### `Current Snapshots/`

Pages saved from the live site in Chrome with **Cmd+S**. Each save is an `.html` file plus a matching `_files/` folder of scripts, styles and images.

These are reference material only. They show what each clone should look like, and the clones take their content from them. Don't edit them. To update one, save the page again from Chrome.

| Snapshot | Live URL | Clone |
|---|---|---|
| `Google Skills - Homepage.html` | `/` | [`Playgrounds/homepage.html`](Playgrounds/homepage.html) |
| `Catalog _ Google Skills.html` | `/catalog` | [`Playgrounds/catalog.html`](Playgrounds/catalog.html) |
| `Choose Your Learning Path _ Google Skills.html` | `/paths` | [`Playgrounds/paths.html`](Playgrounds/paths.html) |
| `AI Boost Bites _ Google Skills.html` | `/collections/ai-boost-bites` | [`Playgrounds/ai-boost-bites.html`](Playgrounds/ai-boost-bites.html) |
| `Cloud _ Google Skills.html` | `/collections/cloud` | [`Playgrounds/cloud.html`](Playgrounds/cloud.html) |
| `Certificate _ Google Skills.html` | `/credentials/certificate` | [`Playgrounds/certificate.html`](Playgrounds/certificate.html) |
| `Google Skills-Skill Badge.html` | `/credentials/skill_badge` | [`Playgrounds/skill-badge.html`](Playgrounds/skill-badge.html) |
| `Technical certification _ Google Skills.html` | `/credentials/tech_certification` | [`Playgrounds/certification.html`](Playgrounds/certification.html) |
| `Organisations - Offers _ Google Skills.html` | `/learningcenter` | [`Playgrounds/organizations.html`](Playgrounds/organizations.html) |

`Google Skills.html` is a second save of the Skill badge page with the same content, so it has no clone of its own.

### `Playgrounds/`

Every playground is plain HTML, CSS and JavaScript, with no framework and no build step. (The reasons are in [`why/001`](why/001-plain-html-for-playgrounds.md).)

```
Playgrounds/
├── homepage.html        ← double-click a page file to open it
├── homepage/            that page's own files
├── catalog.html
├── catalog/
├── …
└── shared/              pieces every page uses
```

Each page is an `.html` file directly inside `Playgrounds/`, with a folder of the same name next to it. The page files sit next to `shared/` on purpose. Safari only lets a local page load files from its own folder and the folders below it. A page tucked inside its own folder couldn't reach `shared/` and would open unstyled.

| File | What it holds | Edit it to… |
|---|---|---|
| `<page>.html` | The page markup, split into commented sections | Change the page structure or static text |
| `<page>/styles.css` | Styles for this page only | Change the look of this page |
| `<page>/data.js` | Repeated content taken from the snapshot, such as cards (only on pages that have cards) | Change what the cards say |
| `<page>/app.js` | Interactions for this page (only on pages that need them) | Change how this page behaves |
| `<page>/assets/` | Images used only by this page | Swap images |

#### `Playgrounds/shared/`

The pieces every page has live here once, so a change shows up on every playground:

| File | What it holds |
|---|---|
| `shell.css` | Design values (colours, fonts, sizes, easing) as CSS variables under `:root`, the type scale, buttons, top bar, side nav, page header, footer, cards, accordion, section nav and video dialog |
| `shell.js` | Builds the top bar, side nav, page header and footer, and runs the shared interactions: menus, the nav toggle, accordions, section nav scroll-spy, video dialogs and card reveal |
| `collections.css` | The layout shared by the Collections pages (AI Boost Bites, Cloud) |
| `credentials.css` | The layout shared by the Credentials pages (Certificate, Skill badge, Certification) |
| `assets/` | Images used by more than one page: logo, credential artwork, GEAR image, shapes, and the activity-type shapes on card chips (`chip-*.svg`) |
| `assets/fonts/` | `google-symbols.woff2`, the live site's own icon font (Google Symbols), so icons match the snapshots glyph for glyph |

#### The side nav and which item is active

Each page says where it sits in the nav with attributes on `<body>`, and `shell.js` does the rest:

```html
<body data-nav="cloud" data-rail="expanded" data-crumb="Cloud">
```

| Attribute | Meaning |
|---|---|
| `data-nav` | The active nav item: `home`, `catalog`, `paths`, `ai-boost-bites`, `cloud`, `certificate`, `skill-badge`, `certification` or `organizations`. For a page inside Collections or Credentials, the group is highlighted, opened, and the page is highlighted inside it. |
| `data-rail` | The side nav look the live page uses: `compact` (96px rail, icon above label) on Home, Catalog, Paths and Organizations; `expanded` (196px drawer, icon beside label) on the Collections and Credentials pages. The menu button switches between the two. On narrow screens the drawer opens over the page. |
| `data-crumb` | The breadcrumb label. Leave it out for no breadcrumbs. |
| `data-console="off"` | Hides the "Apply your skills in Google Cloud console" banner. |

The nav links go between the playgrounds, so you can click through the clones like the real site. DeepMind and Subscriptions have no snapshot yet, so they link to `#`. The list of nav items is `NAV` at the top of `shared/shell.js`.

### `why/`

Numbered notes (`001-…md`, `002-…md`) recording the decisions behind the clones. Each one covers the context, the decision, the reasons, the trade-offs, and when to revisit it.

| # | Decision |
|---|---|
| [001](why/001-plain-html-for-playgrounds.md) | Build playgrounds in plain HTML, CSS and JavaScript |

## Opening a playground

Double-click any `.html` file in `Playgrounds/`, for example `homepage.html`, and it opens in your browser. It works in Chrome, Safari, Edge and Firefox, with nothing to install. Fonts, icons and videos load from Google, so you need to be online for them to show.

## The playgrounds

Links to courses, labs and other pages without a playground point to `#`. The clones show the pages, not the rest of the site.

- **homepage:** hero with search, floating section nav, "Skill up on AI" category chips that switch the cards, GEAR, statistics, credentials accordion, closing block.
- **catalog:** intro, search, filter chips (Credential, Format, Level, Language, Duration) with menus, results and pagination. The snapshot holds the 8 results on page 1 of 1,337, so search and filters work on those 8. With nothing filtered, the count and pagination show the live totals, and other page numbers show the same 8 results again.
- **paths:** headline, category buttons (they show a selected state but don't filter), path cards, GEAR with video, credentials accordion. The snapshot didn't load the path cards' descriptions or durations, so the cards show title and "Managed by Google Cloud".
- **ai-boost-bites** and **cloud:** the Collections layout, with background shapes, media blocks, featured cards, and (Cloud) statistics, a video, and the credentials accordion.
- **certificate**, **skill-badge** and **certification:** the Credentials layout: animated top shape, floating section nav (Overview, How to earn, Showcase), statistics, alternating image sections with quote or statistic cards, Credly cards.
- **organizations:** dismissible events banner, hero with floating shapes, the "Get started" card, offer cards, business impact figures, GEAR banner. The page has no breadcrumbs or console banner, as on the live site.

## Adding a new page

1. Save the live page from Chrome with **Cmd+S** into `Current Snapshots/`.
2. Copy the `.html` file of a playground with a similar layout to `Playgrounds/<new-page>.html`, and make a `Playgrounds/<new-page>/` folder for its own files. Point the page's `styles.css`, `data.js`, `app.js` and `assets/` links at that folder, and set the `<body>` attributes (see above). Keep the `.html` file directly in `Playgrounds/`, or Safari won't load `shared/`.
3. If the page is new to the nav, add it to `NAV` in `shared/shell.js`, or change its `href` from `#` to `<new-page>.html`.
4. Take the content from the snapshot. Put repeated content such as cards in `data.js`, and copy the images it needs into `assets/` (or `shared/assets/` if other pages use them too).
5. Add a row to the snapshot table above.
