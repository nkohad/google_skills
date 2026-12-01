# Interview Lens repository notes

The local `feature/interview-lens` branch starts at `f116fe8` on `origin/feat/student-roadmap`. Its Software Engineer view matches the roadmap mockup, including the three modules, 4-of-7 profile coverage, Skills Summary and Start Module 1 button. The earlier `origin/feat/student-roadmap-flow` contains a placeholder. The roadmap is absent from `main`.

The S0–S8 wireframes and both mockups informed the demo. The approved System design lab replaces the original brief's BigQuery and Cloud Run sequence. A second search of every fetched branch under `Playgrounds/` found the System Design placeholder and catalog imagery. It found no instructional lab template, working lab route for Cloud deployment, or Pod 3 Launchpad page.

## Integration points

- `Playgrounds/roadmap.html` and `Playgrounds/roadmap/app.js` render the personalized roadmap. Relative HTML links provide navigation. Shared CSS variables, Google Symbols, buttons and `Flow.toast()` provide the UI conventions. The repository has no configured lint, type-check or build step.
- `Playgrounds/shared/flow.js` reads role, timeline, weekly hours and document metadata from session storage under `skills-flow-v1`. A fresh ordinary roadmap defaults to Cloud Engineer. The reset demo URL shows Maya's Software Engineer plan with a three-week timeline and five hours per week. The demo selection travels in the URL, preserving the onboarding record.
- `Playgrounds/strengths-gaps/data.js` defines role-specific skill names, levels and demand. Skill names serve as keys. The Lens uses `System design` for both the skill label and ID. The roadmap adapter reads the ordered gaps and overlays readiness on the rendered summary. Module 2 is Cloud deployment.
- The separate saved-plan pages use `roadmap.items` and `roadmap.signedIn` in local storage. Lens progress uses its own keys. The original System Design placeholder remains at `Playgrounds/roadmap-module.html`.

The implementation file list and reset instructions are in [the feature README](../../Playgrounds/interview-lens/README.md).
