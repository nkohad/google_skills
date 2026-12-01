# Type and color

How Google Skills sets type and color, and the rules new sections follow.

**Source:** www.skills.google, measured Dec 1, 2026. Computed styles of visible text on 8 pages (Home, Catalog, Paths, AI Boost Bites, Cloud, Certificate, Skill badge, Organizations) at 1440px and 390px, plus the site's `--md-sys-*` variables. Values live in `src/styles/type.css` and `src/styles/tokens.css`.

## Fonts

- **Google Sans** (`--font-display`, `--font-brand`): headings, card titles, chips, the hero subtitle.
- **Google Sans Text** (`--font-text`): everything you read or press. Also the homepage statistics.
- **Google Symbols**: icons.

## Type roles

| Role | Token | Size/line | Weight | Color | Seen on |
|---|---|---|---|---|---|
| Page title (h1) | `--type-page` | 57/64 | 500 | on-surface | Homepage hero |
| Feature section title (h2) | `--type-section-feature` | 48/52 | 500 | white | "Skill up on AI" |
| Section title (h2) | `--type-section` | 45/52 | 500 | on-surface | GEAR, For teams, Credentials |
| Statistic | `--type-stat` | 48/58 (live: 57.6) | 700 | green | For teams |
| Hero subtitle | `--type-hero-sub` | 24/32 | 400 | on-surface-variant | Homepage hero |
| Card title (h3) | `--type-card-title` | 22/28 | 500 | on-surface | Activity cards, homepage accordion |
| Section subtitle | `--type-section-sub` | 18/24 | 400 | varies by section | AI, Credentials |
| Body | `--type-body` | 16/24 | 400 | on-surface or on-surface-variant | GEAR, closing |
| Strong body | `--type-body-strong` | 16/24 | 500 | on-surface | Medium buttons, emphasis |
| Card text | `--type-card-body` | 14/20 | 400 | on-surface-variant | Activity cards |
| Action | `--type-action` | 14/20 | 500 | by button style | Buttons, accordion links |
| Caption | `--type-caption` | 12/16 | 400 | on-surface-variant | Sources, card metadata |

The Material scale classes (`.display-large` to `.label-small`) are still there. Roles sit on top of them.

## Type rules

1. One h1 per page, one h2 per section, h3 inside cards. Never skip a level.
2. Skills headings are **500**, never bold. 700 is for statistics.
3. On the homepage, h1 and h2 are tracked at -0.02em (`--track-heading`). Card titles and text are not tracked. (Other pages vary: many h2s there are 400 and untracked.)
4. A section uses at most five sizes: 45, 18, 22, 14, plus one of 16 or 12.
5. Text sections are centered, with text at most 720px wide. Text beside media is left-aligned. Card text is always left-aligned.
6. Headings are sentence case, with no period.

Rules 1, 4 and 6 are our working rules. The live site doesn't always keep to them.

## Color

| Job | Token | Value |
|---|---|---|
| Main action, links | `--primary` / `--on-primary` | #0b57d0 / #fff |
| Selected nav, FAB | `--primary-container` / `--on-primary-container` | #d3e3fd / #0842a0 |
| Tonal button, card arrow | `--secondary-container` / `--on-secondary-container` | #c2e7ff / #004a77 |
| Success, "you have this" | `--tertiary` | #146c2e |
| Error | `--error` | #b3261e |
| Page | `--surface` | #fff |
| Light panel, nav rail | `--surface-container-low` | #f8fafd |
| Console banner | `--surface-container` | #f0f4f9 |
| Search field, hover | `--surface-container-high` | #e9eef6 |
| Tracks, placeholder lines | `--surface-container-highest` | #dde3ea |
| Headings, text | `--on-surface` | #1f1f1f |
| Supporting text | `--on-surface-variant` | #444746 |
| Borders | `--outline` / `--outline-variant` | #747775 / #c4c7c5 |
| Feature panel | `--black-panel` | #060606 |
| One phrase of AI emphasis | `--ai-gradient` | #4385f4 → #7a7adb → #aa70b6 → #d96671 |
| Homepage statistics | `--green` | #458c47 |

## Color rules

1. Blue means action or selection. Text is neutral.
2. Filled button for the page's main action (hero, closing). Tonal or outlined inside sections. One button per section.
3. Panels alternate: black, none, none, light, none. Only one black panel per page.
4. The AI gradient is for text about AI, on one phrase per page.

## Shape

Panels and cards 32px radius, media 16px, buttons and chips fully rounded. Card padding 24px. Panel padding 60 to 64px.
