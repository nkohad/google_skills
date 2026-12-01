# Interview Lens: handoff for Neha

## Branch and demo

- Branch: `pod2_solo_learning` (Pod 2 shared branch, Anna's roadmap work plus the Interview Lens and job description work).
- Run from the repo root: `python3 -m http.server 8000`
- Start URL: `http://localhost:8000/Playgrounds/roadmap-new.html?resetLens=1`
- `?resetLens=1` works on any Playgrounds page. It clears the Lens state and `jdProfile`, then lands on the job description step.
- Demo path:
  1. Click "Use a sample Google job description", then "Build my roadmap".
  2. Roadmap: "Google Software Engineer Intern Roadmap", with a star on skills named in the job description.
  3. Start Module 1, which opens the lab page with the tailored breadcrumb.
  4. Task 2 hint "See questions" opens the Lens with the Google question first and expanded.
  5. Show key points ("1 of 5 reviewed"), Start, End Lab, then "I can answer these" and Back to my plan.
  6. Help path: "Not yet, I need help" shows the Launchpad handoff with the company and "Questions reviewed: X of 5".
- Skip path: "Skip for now" gives the original roadmap, with no stars and the original "86% of employers..." tags.

## Files we added

All Lens code is in `Playgrounds/interview-lens/`, plus the lab page and notes.

| File | What it is |
|---|---|
| `Playgrounds/lab.html` | Lab page in the Google Skills lab style, with the Lens panel mount |
| `interview-lens/lab.js`, `reader.js`, `reader.css` | Lab page reader (breadcrumb, sections, tasks) |
| `interview-lens/panel.js` | Lens panel: questions, target company first, wrap-up, handoff |
| `interview-lens/state.js` | Lens state, reset, profile (reads `jdProfile`), handoff data |
| `interview-lens/data/labs.js` | System design lab content and the 5 FAANG questions |
| `interview-lens/jd.js` | Local job description parsing (no AI, no network), roadmap title, stars and key |
| `interview-lens/jd-onboarding.js` | Adapts Pod 1's job description textarea: company field, sample, Build and Skip buttons |
| `interview-lens/roadmapAdapter.js` | Roadmap Start button and module status for the Lens |
| `interview-lens/styles.css` | Lens, star and job description styles |
| `interview-lens/launchpad/index.html`, `app.js` | Launchpad handoff stub (see below) |
| `interview-lens/README.md`, `docs/interview-lens/*` | Notes, prompts and wireframes |

## Files of other pods that we edited

Each edit is small and marked `Interview Lens / JD overlay` in a comment.

| File | Change |
|---|---|
| `Playgrounds/roadmap-new.html` (Pod 1) | Added the Lens stylesheet link and 5 script tags at the bottom (`flow.js`, `strengths-gaps/data.js`, `state.js`, `jd.js`, `jd-onboarding.js`). Also added a favicon link. |
| `Playgrounds/roadmap-new/app.js` (Pod 1) | Added one `mountJobDescription({...})` call at the end of the file. It passes in the role, timeline and skills data. Nothing else changed. |
| `Playgrounds/roadmap.html` (Anna) | Added the Lens stylesheet link and the scripts `interview-lens/data/labs.js`, `state.js`, `jd.js`, `roadmapAdapter.js`. |
| `Playgrounds/roadmap/app.js` (Anna) | Role and skill groups now come from `JobDescription.groups(...)`. Added `JobDescription.decorate(...)` and the `mountRoadmapLens(...)` call. |
| `Playgrounds/goals/app.js` (Pod 1) | After goals, the redirect now goes to `roadmap-new.html?step=jd&from=goals` instead of `portfolio-upload.html`. See the note below. |
| `Playgrounds/shared/shell.js` (shared) | `?resetLens=1` on any page redirects to `roadmap-new.html?resetLens=1`. |

Note on `goals/app.js`: the job description step is only reached through this redirect, and "Build my roadmap" jumps straight to the roadmap. That skips Pod 1's resume upload and strengths and gaps steps. Skip from this path goes on to `portfolio-upload.html`. If Pod 1 wants the full flow, change `build()` in `jd-onboarding.js` to continue to the upload step when `from=goals`, and keep the direct jump only for the demo entry (`?step=jd` without `from=goals`).

## Merging Pod 1's branch: likely conflicts

Pod 1's latest code is already in this branch through `origin/main` (their PR #6). If Pod 1 pushes more, expect conflicts only in these files:

- `Playgrounds/roadmap-new.html`
- `Playgrounds/roadmap-new/app.js`
- `Playgrounds/goals/app.js`
- `Playgrounds/shared/shell.js`
- `Playgrounds/roadmap.html` and `Playgrounds/roadmap/app.js` (Anna's roadmap, if Pod 1 also edits them)

How to resolve: take Pod 1's latest version of the file, then re-add only our hooks, which you can find by searching for `Interview Lens / JD overlay`:

1. `roadmap-new.html`: the Lens stylesheet link and the 5 script tags before `roadmap-new/app.js`.
2. `roadmap-new/app.js`: the `mountJobDescription(...)` call at the end. It needs `pickRole`, `state`, `skillsFor`, `levelFor`, `readyIsCustom`, `readyDate`, `timeIsCustom`, `timeHours`, `checkedValue` and `uploaded`, so if Pod 1 renames any of these, update the call.
3. `goals/app.js`: the redirect to `roadmap-new.html?step=jd&from=goals`.
4. `shell.js`: the `resetLens` redirect at the top.
5. `roadmap.html` and `roadmap/app.js`: the script tags, the `JobDescription.groups` and `decorate` calls, and `mountRoadmapLens`.

Then run the demo path above. The job description card relies on these Pod 1 ids: `job-text`, `job-label`, `to-journey`, `save`, `role-search`, `ready-group`, `time-group`. If they change, the card will break.

## Launchpad stub

`Playgrounds/interview-lens/launchpad/index.html` is our stand-in for Pod 3's page. It shows the handoff (skill, lab, role and company, questions reviewed) and has two buttons. "Continue to Launchpad" already links to Pod 3's real build at `Launchpad/dist/index.html`. When you combine everything, replace this stub with Pod 3's real page and pass it the handoff data. The data is saved by `InterviewLens.addHandoff()` and read with `InterviewLens.handoffs()`, both in `interview-lens/state.js` (skill, lab, role, company, `questionsReviewed`, `questionsTotal`). Pod 3's app doesn't read it yet.
