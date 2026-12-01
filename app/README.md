# Google Skills prototype

The whole clickable prototype in one Vite + React app: homepage, roadmap flow and Launchpad.
Pages not moved over from `Playgrounds/` yet open an in-app note at `#/soon/...`.

## Running it

```bash
cd app
npm install
npm run dev      # http://localhost:5173
```

To produce the static build:

```bash
npm run build    # writes app/dist/
npm run preview  # serves the build
```

The build uses a relative base and hash routing, so it can be served
from a subfolder or GitHub Pages with no server configuration.

## The screens

Routes are hash-based, e.g. `index.html#/mentors`.

| Route | Screen | What it is for |
|---|---|---|
| `#/` | Homepage | Front door of the prototype. |
| `#/goals` | Goals and timeline | Step 1 of the roadmap flow. |
| `#/documents` | Your documents | Step 2. Simulated upload. |
| `#/strengths` | Strengths and gaps | Step 3. |
| `#/roadmap` | Roadmap | Step 4. Saves the roadmap that Launchpad reads. |
| `#/lab/:id` | Lab with Interview Lens | Pod 2's simulated lab, interview questions and wrap-up. |
| `#/launchpad` | Launchpad overview | Start of the mentor and pod screens. |
| `#/mentors` | Mentor directory | Browse verified mentors, filter by session type. Sorted by relevance to the learner's roadmap, with a line on each card for how many learners on that roadmap the mentor has coached. |
| `#/mentors/:id` | Mentor profile and booking | Reviews, rating breakdown, day and time picker. The blue panel above the confirm button shows exactly what the mentor will see, with a consent toggle. |
| `#/booked/:id` | Booking confirmed | What was booked, and what was shared. |
| `#/course/:module` | Course with Interview Lens | Lessons, lab and Lens for a roadmap module, with mentors for learners who are stuck. |
| `#/pod` | Pod space | Peers shown by roadmap position, weekly session, rotating pairing, activity feed. |
| `#/mentor` | Mentor dashboard | Mentee roadmap movement, and the credentials mentoring earns. |
| `#/mentor/session/:menteeId` | Session and feedback | What the mentor knows before speaking, and structured feedback that writes back to the roadmap. |

## Switching roles

The top bar has a prototype-only **Viewing as: Learner / Mentor** control. It navigates to that
side of the product. The role also follows the route, so a mentor screen can be deep-linked or
shared without the control fighting it.

## State

Everything is in `src/state/store.js`, kept in browser storage under `roadmap.items`,
`roadmap.signedIn`, `skills-flow-v1`, `launchpad.v1` and `labs.v1`. Build a roadmap first and Launchpad uses
it; open Launchpad cold and it uses a sample. Mentor feedback is written into the saved roadmap.

## Styles

- `src/styles/tokens.css` and `type.css`: the one set of colors, fonts and type sizes.
- `src/styles/shell.css` and `pages/*.css`: plain CSS moved from the playgrounds. Each file uses
  `@scope` so it only affects its own page and never reaches Launchpad (`.lp`).
- Launchpad screens use Tailwind. Its reset (`preflight.css`) only applies inside `.lp`.

`@scope` needs a current browser: Chrome 118+, Safari 17.4+ or a recent Firefox.

## What is fake

Everything. Mentors, reviews, ratings, availability, mentee names and session history are sample
data in `src/data/mentors.js`. No invites are sent, no Meet links are created, nothing reaches a
real person.
