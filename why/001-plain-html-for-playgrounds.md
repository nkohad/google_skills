# 001: Build playgrounds in plain HTML, CSS and JavaScript

**Date:** 2026-11-25
**Status:** Accepted, to be reviewed when we start prototyping multi-page flows

## Context

We are building hi-fi clones of Google Skills pages. Each page saved in `Current Snapshots/` gets its own folder in `Playgrounds/`. The first one is `Playgrounds/homepage/`.

We had to choose between plain HTML, CSS and JavaScript and a front-end framework such as React or Vue.

## Decision

Build each playground in plain HTML, CSS and JavaScript, with no framework and no build step.

Each playground holds:

- `index.html`: the page markup
- `styles.css`: the styles, with the design values (colours, fonts, spacing) defined at the top
- `data.js`: the content, such as card text, kept apart from the layout
- `app.js`: the interactions
- `assets/`: images

## Why

1. **Nothing to set up.** You double-click `index.html` and it opens in a browser. There are no installs, no build step and no local server.
2. **Fidelity is not limited.** Animations, hover states, scroll behaviour and transitions all run on the same CSS and JavaScript that frameworks produce. Frameworks help organise code; they don't change what users see or feel.
3. **Easy to edit.** You can change a colour or a card's text without knowing a framework.
4. **Close to the real site.** skills.google is built from web components on top of standard HTML, not from a single-page React app.

## Trade-offs

Plain HTML becomes a problem as the number of pages grows, not as fidelity rises:

| Problem | When we'd feel it |
|---|---|
| Shared pieces (top bar, sidebar, footer, cards) are copied into every playground, so one change means editing every page | Around the 3rd to 5th playground |
| Flows across pages with remembered state, such as signed-in status or progress | When we prototype journeys, not single screens |
| Many UI states: logged in or out, empty, loading, error | When we test scenarios |
| Large data sets with filters and sorting | Probably the Catalog page |

## When to revisit

- **At 2 or 3 playgrounds:** move the repeated pieces (design values, top bar, sidebar, footer, cards) into a shared folder that every playground uses. This still needs no framework.
- **When we prototype multi-page flows with state:** move to a framework, for example Vite + React. The cost is a one-time setup and running `npm run dev` instead of opening the file directly. The existing layout, styles and data carry over almost unchanged.
