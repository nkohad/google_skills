# Launchpad

A clickable prototype of Launchpad: mentorship and peer pods inside Google Skills.

Built in Vite + React + Tailwind. The reasons, and how it relates to the plain-HTML
playgrounds, are in [`why/003`](../why/003-react-for-launchpad.md).

## Running it

```bash
cd Launchpad
npm install
npm run dev      # http://localhost:5173
```

To produce the static build:

```bash
npm run build    # writes Launchpad/dist/
npm run preview  # serves the build
```

The build uses a relative base and hash routing, so `dist/index.html` opens from `file://`,
from a subfolder, or from GitHub Pages with no server configuration.

## The screens

Routes are hash-based, e.g. `index.html#/mentors`.

| Route | Screen | What it is for |
|---|---|---|
| `#/mentors` | Mentor directory | Browse verified mentors, filter by session type. Sorted by relevance to the learner's roadmap, with a line on each card for how many learners on that roadmap the mentor has coached. |
| `#/mentors/:id` | Mentor profile and booking | Reviews, rating breakdown, day and time picker. The blue panel above the confirm button shows exactly what the mentor will see, with a consent toggle. |
| `#/booked/:id` | Booking confirmed | What was booked, and what was shared. |
| `#/course` | In-course mentor prompt | A learner stalled on a module is offered mentors who finished that path, with roadmap context already attached. |
| `#/pod` | Pod space | Peers shown by roadmap position, weekly session, rotating pairing, activity feed. |
| `#/mentor` | Mentor dashboard | Mentee roadmap movement, and the credentials mentoring earns. |
| `#/mentor/session/:menteeId` | Session and feedback | What the mentor knows before speaking, and structured feedback that writes back to the roadmap. |

## Switching roles

The top bar has a prototype-only **Viewing as: Learner / Mentor** control. It navigates to that
side of the product. The role also follows the route, so a mentor screen can be deep-linked or
shared without the control fighting it.

## State, and how it connects to the playgrounds

This app shares browser storage with the plain-HTML playgrounds so the two are one journey:

| Key | Area | Purpose |
|---|---|---|
| `roadmap.items` | localStorage | The learner's roadmaps, written by `Playgrounds/shared/roadmap.js` |
| `roadmap.signedIn` | localStorage | Mock sign-in flag |
| `skills-flow-v1` | sessionStorage | In-flight roadmap answers, written by `Playgrounds/shared/flow.js` |
| `launchpad.v1` | localStorage | This app only: bookings, feedback, consent, role |

Two consequences worth knowing when demoing:

- **Build a roadmap first and Launchpad uses it.** Go through
  `Playgrounds/goals.html` → `portfolio-upload.html` → `strengths-gaps.html`, save a roadmap, then
  open Launchpad. The mentor screens show that roadmap.
- **Open Launchpad cold and it uses a sample roadmap**, labelled as a sample in the UI, so the
  context story still demonstrates.

Mentor feedback writes flagged skills back into `roadmap.items`, so after sending feedback on
`#/mentor/session/alex`, those skills show as in-progress on the HTML roadmap pages. That loop is
the feature's main argument, so it is worth showing in a demo.

## Design values

Colors, type scale and the icon font are copied from `Playgrounds/shared/shell.css` into
`src/index.css`, which is also where the Material 3 tokens live. They are duplicated in two files
and can drift; both files carry a note saying so.

## What is fake

Everything. Mentors, reviews, ratings, availability, mentee names and session history are sample
data in `src/data/mentors.js`. No invites are sent, no Meet links are created, nothing reaches a
real person.
