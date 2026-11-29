# 002: Keep plain HTML and use localStorage for the Build a Roadmap prototype

**Date:** 2026-11-29
**Status:** Accepted for this prototype, to be reviewed if the triggers below happen

## Context

[001](001-plain-html-for-playgrounds.md) said to revisit plain HTML once we prototype multi-page flows with saved state. The Build a Roadmap feature is that case. A learner creates a roadmap over three steps, saves it, comes back later, opens it, edits it and deletes it. That needs state that survives page loads and is shared by four pages: the plans list, the new roadmap flow, the roadmap view and the shared top bar.

## Decision

Stay with plain HTML, CSS and JavaScript. Keep the roadmaps in `localStorage` under one key (`roadmap.items`) and the mock sign-in flag under `roadmap.signedIn`. The shared pieces (storage helpers, the delete dialog, the gaps table) live once in `Playgrounds/shared/roadmap.js` and `shared/roadmap.css`.

## Why

1. **The prototype still has to open by double-clicking a file.** A framework needs `npm run dev` and a local server. That breaks the one thing the team likes about these clones.
2. **The state is small.** One list of roadmaps, one flag. `localStorage` holds it without a store library.
3. **The feature has no backend, no real AI and no file parsing.** The hard parts a framework helps with (data fetching, caching, server state) are not here.
4. **The shared code stays in one place.** The old risk in 001 was copying shared pieces into every page. `shared/roadmap.js` avoids that for this feature.

## Trade-offs

| Problem | How it shows up |
|---|---|
| `localStorage` is per browser and per origin | A roadmap saved in Chrome is not in Safari. Opening the pages from `file://` and from a local server gives two separate lists. |
| Storage can be blocked (private windows, strict settings) | Reads and writes are wrapped in try/catch and the pages show a notice. Saved roadmaps then last only until the page changes. |
| No cross-tab updates | Two open tabs can overwrite each other. Fine for a prototype. |
| Hand-written re-rendering | Each page re-renders its own lists with template strings. It is readable now but gets harder with more screens. |

## When to revisit

Move to Vite + React (the layout, styles and data carry over almost unchanged) when any of these happens:

- Roadmaps need to sync across devices, so a real backend or auth is added.
- The roadmap becomes a live view with several widgets that all depend on the same changing data.
- More than about six screens share the same state, or we need many UI states to test (loading, error, offline).
- Two people need to edit the same roadmap.
