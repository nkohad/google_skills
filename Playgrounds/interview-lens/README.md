# Interview Lens playground

From the repository root run `python3 -m http.server 8000`, then open [the job description step](http://localhost:8000/Playgrounds/roadmap-new.html?resetLens=1). Use the same server origin for the lab and Launchpad so all pages share browser storage.

## Demo

1. Choose **Use a sample Google job description** and **Build my roadmap**. The Google roadmap (S1) highlights matching skills. Select **Start Module 1: System design**.
2. The lab opens with a collapsed Lens (S2). Select **Start** in the navy header to begin the 45-minute countdown. The same button now says **End Lab**. Use the sticky section menu to jump to Task 2. **Open Lens** shows five FAANG questions, with the target company first when it has a question (S3). Task 2’s **See questions** opens Google’s scaling question directly (S4).
3. Select **Show key points**. A question counts as reviewed on reveal. The Google, Meta and Apple questions link to the related lab task. Each task has a copyable example and a simulated progress check.
4. Select **End Lab** for the wrap-up (S5). Copy the resume bullet or interview line. **I can answer these** opens the interview-ready confirmation (S6). **Undo** restores the previous status.
5. **Back to my plan** shows the updated skill, coverage and completed lab (S8). **View Module 2: Cloud deployment** opens its existing module details. This module has no lab.
6. Reset and choose **Not yet, I need help** at the wrap-up (S7). **Open Launchpad** shows the company and reviewed count in the handoff. **Continue to Launchpad** opens Pod 3’s community app. **Back to my plan** keeps System design in Skills to build with a Needs help tag.

**Reset demo** in the Lens footer and `?resetLens=1` on a playground clear the session’s job description and return to the job-description input. **Skip for now** opens the untailored demo roadmap. Opening the ordinary roadmap URL uses Pod 1's onboarding profile. The demo URL supplies Maya’s role and scheduling defaults without writing a new onboarding record.

## Files

| Path relative to Playgrounds | Purpose |
| --- | --- |
| `lab.html` | Shared lab shell, selected by the `id` query parameter. |
| `interview-lens/data/labs.js` | Hand-written lab metadata, task steps, commands, example output and optional Lens content. Add a lab entry with the roadmap role and exact skill name to reuse the template. |
| `interview-lens/reader.js`, `interview-lens/reader.css` | Signed-in lab layout, navigation rail, section selection and scrolling, search and feedback. |
| `interview-lens/lab.js` | Lab details, credentials, navigation, countdown, progress checks, clipboard and completion. |
| `interview-lens/panel.js` | Role selection, questions, key points, wrap-up and skill decisions. |
| `interview-lens/state.js` | Profile adapter, per-lab local storage, help handoffs, navigation and reset. |
| `interview-lens/roadmapAdapter.js` | Badge, module actions, completed labs, coverage and skill status. |
| `interview-lens/styles.css` | Responsive lab, Lens and roadmap additions using the shared design tokens. |
| `interview-lens/launchpad/index.html`, `interview-lens/launchpad/app.js` | Handoff card and entry to Pod 3’s community app. |
| `interview-lens/jd.js`, `interview-lens/jd-onboarding.js` | Match the pasted description to role skills, save the session JD and display roadmap evidence. |
| `roadmap-new.html`, `roadmap-new/app.js`, `goals/app.js` | Reuse Pod 1’s description field and pass onboarding choices into the demo. |
| `roadmap.html`, `roadmap/app.js` | Load and call the Lens adapter in the existing roadmap. |
| `shared/shell.js` | Forward reset requests from other playgrounds to the job-description step. |

Lab state lives under `interviewLens.v1.<labId>` in local storage. Handoffs live in `interviewLens.handoffs`. A one-time session flag triggers the plan-update toast. The lab uses a stored deadline so its timer survives refresh. All credentials, tasks and measurements are simulated.
