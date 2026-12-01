# 003: Build Launchpad in Vite + React + Tailwind, alongside the plain-HTML playgrounds

**Date:** 2026-11-29
**Status:** Accepted for Launchpad, to be reviewed if the triggers below happen

## Context

[001](001-plain-html-for-playgrounds.md) chose plain HTML, CSS and JavaScript and said to revisit
"when we prototype multi-page flows with state". [002](002-roadmap-state.md) hit that case for Build
a Roadmap, looked at it again, and stayed on plain HTML with `localStorage`. It listed what would
change the answer:

> Move to Vite + React when any of these happens: [...] More than about six screens share the same
> state, or we need many UI states to test (loading, error, offline).

Launchpad is the mentorship and peer-pod half of the student experience: a mentor directory,
a profile with booking, a booking confirmation, an in-course prompt, a pod space, a mentor
dashboard and a session feedback screen. Seven screens, and they share one pile of state: the
learner's roadmap, the current booking, the consent flag, the mentor's feedback, and which role
you are viewing as. The mentor's feedback also has to write back into the learner's roadmap, so
two different views of the same record have to stay in step.

That is the 002 trigger, reached.

## Decision

Build Launchpad as a Vite + React + Tailwind app in `Launchpad/`. Keep the existing playgrounds in
plain HTML. The two share browser storage rather than each keeping their own copy of the truth:

| Key | Area | Written by | Read by |
|---|---|---|---|
| `roadmap.items` | localStorage | `shared/roadmap.js`, Launchpad | both |
| `roadmap.signedIn` | localStorage | `shared/roadmap.js` | both |
| `skills-flow-v1` | sessionStorage | `shared/flow.js` | both |
| `launchpad.v1` | localStorage | Launchpad only | Launchpad |

Launchpad reads the learner's real roadmap if the HTML flow saved one, and falls back to a clearly
flagged sample roadmap if not, so the prototype still demonstrates roadmap context for a tester who
has not been through Build a Roadmap. Mentor feedback writes flagged skills back into
`roadmap.items`, so the HTML roadmap pages show what the mentor said.

Design values are not re-invented. `Launchpad/src/index.css` copies the Material 3 tokens and the
type scale out of `Playgrounds/shared/shell.css`, and the app self-hosts the same
`google-symbols.woff2` the playgrounds use.

## Why

1. **The state is genuinely shared now.** Seven screens, two roles and a write-back loop. 002's own
   trigger names this.
2. **It does not cost the playgrounds anything.** They still open by double-clicking. Only the new
   folder needs a build.
3. **Shared storage beats a shared component library.** The two halves stay independent, and a
   learner can move between an HTML roadmap page and a React mentor page without losing state.
4. **The build output is still static.** `npm run build` produces plain files that open from
   `file://` or any static host, so deploying stays as simple as the playgrounds.

## Trade-offs

| Problem | How it shows up |
|---|---|
| Launchpad needs `npm install` and `npm run dev` | A contributor who only wants to edit a playground still needs nothing; a contributor touching Launchpad needs Node |
| Two styling systems in one repo | `shell.css` for the playgrounds, Tailwind for Launchpad. The tokens are duplicated in two files and can drift. Both files say so at the top. |
| Shared storage is a loose contract | Nothing enforces the shape of `roadmap.items` across the two. If `shared/roadmap.js` changes that shape, `Launchpad/src/state/store.js` has to change with it. |
| Routing is hash-based (`#/mentors`) | Chosen so the build works from `file://` and from a static host with no rewrite rules. URLs are slightly uglier. |

## When to revisit

- **If the playgrounds start needing the same shared state**, port them into the React app rather
  than widening the storage contract any further.
- **If the token duplication causes a visible mismatch**, generate `index.css` tokens from
  `shell.css` instead of copying them.
- **If this ever gets a real backend**, the storage contract above is the thing to replace first.
