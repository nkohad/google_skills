# Skills Baseline

High-fidelity clones of pages from [Google Skills](https://www.skills.google). We use them as a baseline for prototyping: each clone looks and behaves like the live page, so changes can be tried out on a realistic copy.

## Folders

```
Skills Baseline/
├── Current Snapshots/   Reference pages saved from Chrome (source of truth, don't edit)
├── Playgrounds/         One editable clone per snapshot page
└── why/                 Records of the decisions behind how the clones are built
```

### `Current Snapshots/`

Pages saved from the live site in Chrome with **Cmd+S**. Each save is an `.html` file plus a matching `_files/` folder of scripts, styles and images.

These are reference material only. They show what each clone should look like, and the clones take their content from them. Don't edit them. To update one, save the page again from Chrome.

| Snapshot | Clone |
|---|---|
| `Google Skills - Homepage.html` | [`Playgrounds/homepage/`](Playgrounds/homepage/) |

### `Playgrounds/`

Each snapshot page gets its own folder. Every playground is plain HTML, CSS and JavaScript, with no framework and no build step. (The reasons are in [`why/001`](why/001-plain-html-for-playgrounds.md).)

Every playground has the same layout:

| File | What it holds | Edit it to… |
|---|---|---|
| `index.html` | The page markup, split into commented sections | Change the page structure or static text |
| `styles.css` | All styles. Design values (colours, fonts, sizes, easing) are CSS variables at the top under `:root` | Change the look |
| `data.js` | The content taken from the snapshot, such as card titles, descriptions and durations | Change what the cards say |
| `app.js` | The interactions | Change how things behave |
| `assets/` | Images and icons | Swap images |

### `why/`

Numbered notes (`001-…md`, `002-…md`) recording the decisions behind the clones. Each one covers the context, the decision, the reasons, the trade-offs, and when to revisit it.

| # | Decision |
|---|---|
| [001](why/001-plain-html-for-playgrounds.md) | Build playgrounds in plain HTML, CSS and JavaScript |

## Opening a playground

Double-click `index.html` in a playground folder and it opens in your browser. There's nothing to install. Fonts and icons load from Google Fonts, so you need to be online for the text and icons to show properly.

## The homepage playground

[`Playgrounds/homepage/`](Playgrounds/homepage/) clones the Google Skills homepage. From top to bottom:

- **Top bar:** logo, search, help and language menus, Sign in and Join buttons
- **Side rail:** Home, Catalog, Paths and expandable groups. The menu button collapses it, or opens it as a drawer on narrow screens.
- **Console banner and hero:** headline and a search box with a clear button
- **Floating section nav:** highlights the section you've scrolled to
- **Skill up on AI:** category chips that switch the set of course and path cards, which slide in one after another. The cards come from `data.js`.
- **Join GEAR:** a media and message block
- **Statistics:** the "train your team" figures
- **Credentials:** an accordion that switches the artwork beside it
- **Start building** and the **footer**

Links point to `#`. The clone shows the page, not the rest of the site.

## Adding a new page

1. Save the live page from Chrome with **Cmd+S** into `Current Snapshots/`.
2. Make a folder for it under `Playgrounds/` with the same five parts: `index.html`, `styles.css`, `data.js`, `app.js` and `assets/`.
3. Take the content from the snapshot and put it in `data.js`, and copy the images it needs into `assets/`.
4. Add a row to the snapshot table above.

Once there are two or three playgrounds, the shared pieces (design values, top bar, side rail, footer, cards) should move into a shared folder. See "When to revisit" in [`why/001`](why/001-plain-html-for-playgrounds.md).
