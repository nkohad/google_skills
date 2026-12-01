# Update: Job description input, Google roadmap, FAANG questions in the Interview Lens

You're working in our team's Google Skills clone repo. I (Pod 2) built the Interview Lens on the branch `feature/interview-lens`, which is based on Pod 1's roadmap branch `feat/student-roadmap`. The relevant files are in `Playgrounds/` (plain HTML, CSS and JS) and my notes are in `docs/interview-lens/` (`REPO_NOTES.md`, `CODEX_PROMPT_interview_lens.md`, wireframes S0 to S8).

This task has 4 changes. Do not change anything else.

---

## Step 0: Sync with the latest code first

1. Run `git status`. If I have uncommitted changes on `feature/interview-lens`, commit them with the message "WIP: Interview Lens before JD update". Don't discard anything.
2. Run `git fetch --all`. Check `origin/feat/student-roadmap` and `origin/main` for new commits since our branch point. Pod 1 may have pushed updates, possibly including a job description feature.
3. Bring those updates into `feature/interview-lens` (merge or rebase, whichever is cleaner). If there are conflicts, **keep Pod 1's changes** to their own files and re-apply only my small mount points on top. Don't push to or rewrite Pod 1's branch.
4. Search the updated code for an existing job description feature (look for "job description", "jobDescription", "JD", "paste", textareas in onboarding or roadmap files).
   - **If Pod 1 already built it:** use theirs. Read the company, role and skills from wherever they store them (likely `sessionStorage`, like the role and timeline). Skip to Change 2.
   - **If it doesn't exist:** build it as described in Change 1.
5. Tell me in one short paragraph what you found, then keep going. Don't wait for my OK unless you'd have to overwrite a teammate's work.

---

## Change 1: Job description input (only if Pod 1 doesn't have one)

Add a step where the student pastes a job description, so the roadmap is built for a specific company.

**Where:** in Pod 1's onboarding flow, right after the student picks their role and timeline. If adding a step there means rewriting their files, add it as a card at the top of the roadmap page instead. Put the logic in its own file (e.g. `Playgrounds/jd-input.js` plus CSS), and keep edits to Pod 1's files to a few lines.

**UI** (match the existing roadmap and onboarding style):
- Heading: "Paste a job description"
- Helper text: "We'll tailor your roadmap to what this company asks for."
- Company field (text input), auto-filled when a company is detected, and editable.
- Large textarea for the job description.
- Link button: "Use a sample Google job description". It fills both fields with the sample below.
- Primary button: "Build my roadmap". Secondary text link: "Skip for now".
- After submitting, a small chip on the roadmap: "Tailored to your Google job description · Edit".

**Parsing (deterministic, no AI, no network calls):**
- **Company:** use the company field. If it's empty, find the first match in the text from: Google, Meta, Amazon, Apple, Netflix, Microsoft.
- **Role title:** find "Software Engineer", "Data Analyst" or "Product Manager" (plus "Intern" if present). Default to the role picked in onboarding.
- **Skills:** for each skill in the roadmap's existing role data, match a small keyword list (case-insensitive). Example keyword map, which you should extend to cover all of the roadmap's real skill IDs:
  - System design: "system design", "scalable", "scalability", "distributed systems", "large-scale"
  - Data structures and algorithms: "data structures", "algorithms"
  - SQL / databases: "sql", "database", "databases"
  - Cloud: "cloud", "google cloud", "gcp"
  - APIs: "api", "apis", "rest"
  - Testing: "testing", "unit tests"
  - Version control: "git", "version control"
- Save the result to `sessionStorage`, next to the existing role and timeline values. Use a new key like `jdProfile`:
  ```json
  { "company": "Google", "roleTitle": "Software Engineer Intern", "skillsInJd": ["system-design", "dsa", "sql"], "rawText": "..." }
  ```
- **If no job description is given,** everything falls back to today's behavior.

**Sample Google job description** (our own made-up text, for the demo):

> Google, Software Engineering Intern, Summer 2027
>
> As a Software Engineering Intern at Google, you'll work on a team building products used by millions of people. You'll design, write and test code, and learn how Google builds scalable, distributed systems.
>
> Minimum qualifications: Currently pursuing a BS in Computer Science or a related field. Experience with data structures and algorithms. Experience coding in Python, Java or C++.
>
> Preferred qualifications: Experience with system design or building scalable services. Familiarity with SQL and databases. Experience with Google Cloud or another cloud platform. Experience building or using REST APIs. Familiarity with testing and Git.

---

## Change 2: Roadmap is tailored to the company

When a `jdProfile` exists (from Pod 1's feature or from Change 1):

1. **Title:** change the roadmap heading to "{Company} {Role title} Roadmap". For the demo: **"Google Software Engineer Roadmap"**. If the role title has "Intern", keep it: "Google Software Engineer Intern Roadmap" is also fine. Use whichever reads better in the existing layout.
2. **Skill evidence tags:** each skill currently shows a generic stat like "86% of employers ask for this". Change it as follows:
   - If the skill is in `skillsInJd`, show **"Google asks for this"** (using the detected company name) in a highlighted chip with a small Google-blue accent.
   - If the skill isn't in the job description, keep the original stat tag exactly as it is.
   - Sort or group skills so the ones the company asks for come first within each group. Don't change which group a skill is in.
3. **Breadcrumb and lab links:** wherever the lab page shows the roadmap name (breadcrumb, Lens role chip), use the tailored name. For example, the breadcrumb becomes: home › Google SWE Roadmap › Module 1: System design › System design basics: Build a scalable web service.
4. Do this through a small overlay script loaded by the roadmap page, the same way the Lens status overlay works. Don't rewrite Pod 1's role data.

---

## Change 3: Interview Lens questions come from FAANG, with Google highlighted

Replace the Lens questions for the Module 1 System design lab with **5 questions, one from each FAANG company**. Use this exact copy:

1. **Google:** "Your service slows down when traffic spikes. What would you do?"
   - Find the bottleneck first using metrics and logs
   - Scale out with more instances behind a load balancer
   - Move slow work to a queue, and cache repeated reads
   - Related task: Task 2
2. **Meta:** "When would you add a cache, and what can go wrong?"
   - Add one for read-heavy data that's requested again and again
   - Cached data can go stale, so set expiry times or clear it on updates
   - Keep the database as the source of truth and plan for cache misses
   - Related task: Task 3
3. **Amazon:** "How would you design a URL shortener?"
   - Clarify requirements first: scale, read vs. write traffic, custom links
   - Core parts: an API, short ID generation (hash or base62), a key-value store
   - Scale reads with caching, and handle collisions and link expiry
4. **Apple:** "How would you design a rate limiter for an API?"
   - Decide the limit and who it applies to (per user, per IP, per key)
   - Use a token bucket or sliding window counter
   - Store counters in a fast shared store like Redis so every instance agrees
   - Related task: Task 3
5. **Netflix:** "How would you keep a service running if one region goes down?"
   - Run in more than one region or zone behind a global load balancer
   - Use health checks so traffic fails over automatically
   - Replicate data, and degrade gracefully (for example, serve cached content)

**Highlighting the target company:**
- Read the target company from `jdProfile.company`. If there's no job description, use the profile's first target company. Default to Google.
- Put the target company's question(s) **first**.
- Style that question card with a Google-blue left border (or full border) and a small badge: **"Your target: Google"**.
- The other FAANG questions use the normal style.
- Under the "Real interview questions" heading, add a one-line caption: "From FAANG interviews · Google first because it's your target".
- The Task 2 inline hint ("Scaling comes up in SWE intern interviews · See questions") still opens the Google question.
- Update every count that said 3: "X of 5 reviewed", the collapsed Lens line "5 interview questions on this lab", the wrap-up line "Can you answer these questions?", and the "Questions reviewed: X of 5" line in the Pod 3 handoff.
- Company tags on the collapsed Lens: show the target company tag first, highlighted, then "+4 FAANG".

**"Why it matters"** becomes: "Google's job description asks for experience building scalable systems, and SWE intern interviews often include a light system design question. This lab covers the basics: scaling a service and adding a cache." Use the detected company name and keep the generic version when there's no job description.

**Role chip:** "For: Google SWE Intern" (company + short role) when a job description exists.

Keep the resume bullet and interview line exactly as they are now.

---

## Change 4: Reset and demo path

- `?resetLens=1` should also clear `jdProfile`, so the demo starts fresh at the job description step (or at the roadmap with the job description card, if that's where you put it).
- The full demo path must work end to end:
  1. Onboarding: pick role and timeline
  2. Paste a job description: click "Use a sample Google job description" → "Build my roadmap"
  3. The roadmap shows "Google Software Engineer Roadmap", with "Google asks for this" chips and Google-asked skills first
  4. Start Module 1 → the lab page (real Google Skills lab UI) with the tailored breadcrumb
  5. Task 2 hint "See questions" → the Lens opens with the Google question highlighted, first and expanded
  6. Show key points → "1 of 5 reviewed"
  7. End Lab → wrap-up → "I can answer these" → Back to my plan → roadmap updated
  8. Reset and check the "Not yet, I need help" path → the Launchpad handoff shows "Questions reviewed: X of 5" and the company

---

## Rules

- Plain HTML, CSS and JS, to match the repo. No new dependencies, no AI or network calls for parsing.
- Keep edits to Pod 1's and Pod 3's files minimal and clearly commented (`// Interview Lens / JD overlay`). Don't reformat their files.
- No em dashes in any UI copy.
- Don't break the flow without a job description: skipping it should give the original roadmap and the original 86%-style tags.

## When you're done

1. Run through the demo path above, plus the skip-job-description path, and fix anything that fails.
2. Commit locally on `feature/interview-lens` with a clear message. Don't push.
3. Start the local server from the repo root (`python3 -m http.server 8000`) and open the starting page in my browser with `?resetLens=1`.
4. Reply with: what you found from Pod 1 (whether their job description feature existed), every file you created or changed with a one-line reason, the URL to start from, and anything you had to assume.
