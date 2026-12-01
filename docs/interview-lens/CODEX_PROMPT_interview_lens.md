# Codex task: Build the Interview Lens demo (Pod 2, Google Skills clone)

## 0. Files that come with this prompt

Copy these into the repo at `docs/interview-lens/` before you start, and read every one of them. They are the source of truth for layout, order and behavior.

| File | What it shows |
|---|---|
| `S0_flow_overview.png` | The whole click path, S1 to S8, including the "I need help" branch |
| `S1_roadmap_entry.png` | Existing roadmap page. Only add a badge and wire "Start lab" |
| `S2_lab_lens_collapsed.png` | Lab page with the Lens collapsed and an inline hint in Task 3 |
| `S3_lens_open.png` | Lens open: "Why it matters" + 3 collapsed questions |
| `S4_question_expanded.png` | One question expanded: "Show key points" reveal |
| `S5_lab_complete_wrapup.png` | After "End lab": resume bullet, interview line, two decision buttons |
| `S6_interview_ready.png` | After "I can answer these" |
| `S7_sent_to_launchpad.png` | After "Not yet, I need help" (handoff to Pod 3) |
| `S8_roadmap_updated.png` | Back on the roadmap with the skill status updated and the next lab shown |
| `ui-mockup-lens.png` | Visual style reference for the Interview Lens panel (picture only, not built yet) |
| `ui-mockup-roadmap.png` | Visual reference for the roadmap page, which may already be built on another branch (see section 2) |

Each wireframe has red numbered markers. The "What happens" column on the right of each image explains exactly what each marker does when clicked. Build every marker's behavior.

**Wireframes define layout, order, copy and behavior. They do NOT define visual style.** They are lo-fi on purpose (gray boxes, squiggles for filler text). The real UI must match the visual style that already exists in this repo's Google Skills clone (fonts, colors, spacing, buttons, cards, icons). Use `ui-mockup-lens.png` for the Lens panel's look. Use `ui-mockup-roadmap.png` only to recognize the roadmap page and to match it if you have to touch it; never rebuild the roadmap from the picture if a coded version exists. If a mockup and the wireframes disagree on behavior or order, the wireframes win.

Squiggly lines in the wireframes are placeholder body text. Keep whatever real lab text already exists in the repo there.

---

## 1. Context (read this so you understand what you're building)

We're a student product team (Product@GT) working with Google's Skills team on what Google Skills should look like for college students. Our team split into 3 pods along a student's journey:

1. **Pod 1, Discovery and onboarding:** the student sets a target role and timeline, uploads a resume or transcript, and gets a **roadmap** that tells her which lab to do next. **This roadmap page already exists in the repo.**
2. **Pod 2, Solo learning (this task):** the **Interview Lens**. It's a panel on existing Google Skills **lab pages** that turns each lab into interview prep and resume proof.
3. **Pod 3, Peer-to-peer:** **Launchpad** (community Q&A, mentor matching, peer pods). Students who get stuck are handed off there.

**Persona for the demo:** Maya, a 3rd-year CS student. Target role: SWE Intern. Target companies: Google, Microsoft. Interviews in about 3 weeks. 5 hours a week.

**The Interview Lens, in one line:** "Turn every lab into an interview answer."

It has 4 parts, shown progressively (don't show everything at once):
1. **Why it matters:** ties the lab to her target role.
2. **How it's tested:** 2 to 3 real interview questions on the lab's concept, tagged by company. She tries to answer, then reveals the key points.
3. **Say it on your resume:** a draft resume bullet based on what she built in the lab (plus a one-line way to say it in an interview).
4. **I can answer these:** marks the skill interview-ready. If she's stuck, "Not yet, I need help" sends the skill to Launchpad (Pod 3).

**Demo path we will click through live (must work end to end without errors):**
Roadmap (S1) → Start lab → Lab with Lens collapsed (S2) → click inline hint "See questions" → Lens opens with Q1 expanded (S4) → Show key points → End lab → Wrap-up (S5) → Copy resume bullet → I can answer these (S6) → Back to my plan → Roadmap updated (S8).
Second path: S5 → Not yet, I need help (S7) → Open Launchpad.

---

## 2. Before writing any code: explore the repo and avoid conflicts

Other pods are working in this same repo. Do this first and report what you found before making changes.

1. Run `git status`, then `git fetch --all`. Do not work on top of uncommitted changes from someone else.
2. **Find the roadmap.** The roadmap page may NOT be on `main` yet. It may only exist on a teammate's branch. Run `git branch -a` and `git log --oneline --all -- '*roadmap*' '*Roadmap*'` (and search branch names for "roadmap", "onboarding", "pod1", "plan"). Compare against `ui-mockup-roadmap.png` to confirm you found the right one.
   - If the roadmap is on `main`: create `feature/interview-lens` from `main`.
   - If the roadmap is only on another branch: create `feature/interview-lens` **from that branch**, so the Lens builds on top of it. Do not merge it into `main`, and do not push to or rewrite that branch.
   - If you find more than one candidate, or none: **stop and ask me which branch to use** before writing code.
3. Find and read:
   - The framework, router, styling approach and component library (check `package.json`, the app/router folder, global styles, any theme or tokens file).
   - The **roadmap page** (Pod 1's). Find its route, its component, and where its data comes from (mock JSON, context, store, localStorage, etc.).
   - The **lab page** (the Google Skills lab clone, sometimes called a "playground"). Find its route, its layout, how lab tasks/steps are rendered, and whether it has an "End lab" or completion state.
   - Any **Launchpad** page (Pod 3's), if it exists.
   - Any shared user/profile state (target role, skills, plan).
4. Write a short summary in `docs/interview-lens/REPO_NOTES.md`: which branch you based on and why, framework, routes found, data sources, and the exact files you plan to touch.
5. **Report this summary to me and wait for my OK before coding.**

**No-conflict rules (strict):**
- Put all new Lens code in its own folder, e.g. `src/features/interview-lens/` (match the repo's folder conventions if they differ).
- Do **not** rename, move, reformat or restyle files owned by other pods. No repo-wide formatting runs.
- Edits to existing files must be **minimal mount points only**: e.g. add the Lens component into the lab page layout, add the badge into the roadmap's Next up card, add a route for the Launchpad stub if none exists.
- Do not change existing roadmap data shapes. If you need new fields (like skill status), add them through an adapter in the Lens folder or as optional fields that don't break existing code.
- Do not add new heavy dependencies. Use what the repo already has. If you truly need one, explain why in the final summary.
- If the roadmap or lab page doesn't exist where expected, stop and report back instead of building a replacement.
- Run the repo's existing lint, type check and build before finishing. Fix anything you broke. Don't "fix" unrelated warnings in other pods' files.

---

## 3. Data: types, mock content and shared state

### 3.1 Types (adapt naming to the repo's language: TS preferred if the repo uses it)

```ts
// What Pod 1's roadmap provides (read it from the existing roadmap data; adapt if names differ)
type StudentProfile = {
  name: string;                 // "Maya"
  targetRole: RoleId;           // "swe-intern"
  targetCompanies: string[];    // ["Google", "Microsoft"]
  interviewInWeeks?: number;    // 3
  hoursPerWeek?: number;        // 5
};

type RoleId = "swe-intern" | "data-analyst-intern" | "pm-intern";

type SkillStatus = "to-learn" | "in-progress" | "strong" | "interview-ready" | "needs-help";

type SkillState = { id: string; label: string; status: SkillStatus };

type LensQuestion = {
  id: string;
  company: string;              // "Google"
  prompt: string;
  keyPoints: string[];          // exactly 3 for the demo
  relatedTaskId?: string;       // e.g. "task-3", used by "You did this in Task 3"
};

type LensContent = {
  labId: string;                // "bigquery-sql-basics"
  skillId: string;              // "sql-joins"
  roleId: RoleId;
  whyItMatters: string;
  inlineHints: { taskId: string; text: string; questionId: string }[];
  questions: LensQuestion[];
  resumeBullet: string;
  interviewLine: string;
};

// What the Lens hands to Pod 3 (Launchpad)
type LensHandoffToPod3 = {
  studentName: string;
  skillId: string;
  skillLabel: string;
  labId: string;
  labTitle: string;
  roleId: RoleId;
  targetCompanies: string[];
  questionsReviewed: number;
  questionsTotal: number;
  status: "needs-help" | "interview-ready";
  createdAt: string;            // ISO timestamp
};

// Lens UI state, persisted per lab
type LensUIState = {
  panel: "collapsed" | "open" | "wrapup" | "ready" | "needs-help";
  expandedQuestionId: string | null;
  revealedQuestionIds: string[];
  labCompleted: boolean;
  previousSkillStatus?: SkillStatus;   // for Undo
};
```

### 3.2 Mock content (use this exact copy)

Store this as `src/features/interview-lens/data/lensContent.(ts|json)`. Clearly comment that it's demo content written by hand, not generated.

**Lab 1: `bigquery-sql-basics`** (title: "Query data with BigQuery SQL", ~45 min, Introductory)
- Skill: `sql-joins` / "SQL joins"
- Lab tasks (only if the lab page doesn't already have real tasks; otherwise keep theirs and attach the hint to the JOIN task):
  - Task 1. Open the BigQuery console
  - Task 2. Explore the dataset
  - Task 3. Combine tables with JOINs  ← inline hint goes here
  - Task 4. Filter and aggregate results
- **Why it matters:** "SWE interns often work with data, and SQL JOINs are a common topic in technical screens. This lab is the skill behind the questions below."
- **Inline hint (Task 3):** "JOINs come up in SWE intern interviews" + link "See questions" (opens Q1)
- **Questions:**
  1. **Google:** "When would you use a LEFT JOIN instead of an INNER JOIN?"
     - INNER JOIN keeps only rows that match in both tables
     - LEFT JOIN keeps every row from the left table, with NULLs where there is no match
     - Use LEFT when you can't lose records, e.g. customers with no orders
     - relatedTaskId: task-3
  2. **Microsoft:** "How would you find customers who never placed an order?"
     - LEFT JOIN customers to orders on the customer ID
     - Filter WHERE the order ID IS NULL
     - Mention NOT EXISTS as another valid approach
     - relatedTaskId: task-3
  3. **Amazon:** "Your JOIN returns more rows than expected. Why?"
     - The join key isn't unique on one side, so rows multiply (one-to-many)
     - Check key uniqueness with GROUP BY and COUNT
     - Fix by deduplicating or aggregating before the join, or joining on the full key
     - relatedTaskId: task-3
- **Resume bullet:** "Wrote BigQuery SQL queries using INNER and LEFT JOINs to combine customer and order data and find customers with no purchases."
- **Interview line:** "In a Google Cloud lab, I used BigQuery to join customer and order data. I used a LEFT JOIN so customers with no orders still showed up, then filtered for NULLs to find them."

**Lab 2: `cloud-run-api`** (title: "Deploy an API with Cloud Run", ~50 min). Lighter placeholder:
- Skill: `containers` / "Containers"
- Why it matters: "SWE interns are often asked how they'd ship and scale a service. This lab covers the basics."
- 1 question, **Google:** "What happens when your Cloud Run service gets a sudden spike in traffic?" Key points: Cloud Run scales container instances up automatically; it can scale to zero when idle; watch cold starts and set min instances if latency matters.
- Show "More questions coming soon" under it.
- Resume bullet: "Containerized and deployed a REST API to Cloud Run with autoscaling."
- Interview line: "In a Google Cloud lab, I deployed an API to Cloud Run and saw how it scales instances up with traffic and down to zero when idle."

**Other roles** (`data-analyst-intern`, `pm-intern`): the role chip can switch to them, but the Lens just shows "Questions for this role are coming soon."

### 3.3 Shared state

- Read the student profile and skill statuses from **wherever the roadmap already keeps them**. If it uses a context/store, extend it carefully. If it's static mock data, add a small Lens store (e.g. React context + `localStorage` key `interviewLens.v1`) that the roadmap reads through a tiny adapter to overlay skill statuses.
- If no profile exists, default to Maya (above) so the demo always works.
- Persist `LensUIState` per lab in `localStorage` so refresh keeps the state.
- Store the Pod 3 handoff list in `localStorage` key `interviewLens.handoffs` (array of `LensHandoffToPod3`).
- **Reset for demos:** visiting any page with `?resetLens=1` clears all `interviewLens.*` keys and restores the starting state (S1 with SQL joins = "to-learn"). Also add a small, low-contrast "Reset demo" link in the Lens footer.

---

## 4. Screen-by-screen spec

### S1: Roadmap (existing page, see `S1_roadmap_entry.png`)
- **Do not rebuild.** Use the existing roadmap component and its layout and copy.
- Add to the Next up lab card (only for labs that have Lens content):
  - A badge: "👁 Interview Lens included for SWE Intern" (use the repo's icon set instead of an emoji if it has one). Tooltip: "Interview questions and resume help for this lab, based on your target role."
- Make the card's "Start lab" button route to the lab page for `bigquery-sql-basics`, using the repo's existing lab route pattern. If the button already routes to a lab, just make sure it's the right lab ID.

### S2: Lab page, Lens collapsed (`S2_lab_lens_collapsed.png`)
- Layout: existing lab content on the left. Lens panel in a **right column, about 360 to 380px wide, sticky** while the lab scrolls. On screens under 1024px wide, the Lens stacks below the lab header instead.
- Lens only renders if a target role exists AND Lens content exists for this lab + role. Otherwise render nothing (the lab page must look exactly as before).
- Collapsed Lens shows: header "Interview Lens", role chip "For: SWE Intern ▾", company tags (Google, Microsoft), text "3 interview questions on this lab", and an **"Open Lens"** button.
- **Inline hint** inside Task 3: a highlighted callout "💬 JOINs come up in SWE intern interviews · See questions →".
- Behaviors:
  - **Open Lens** → panel = `open` (S3).
  - **See questions** (inline hint) → panel = `open`, expand Q1 (S4), smoothly scroll the Lens into view, and give Q1 a short highlight pulse.
  - **Role chip** dropdown → switch role. Non-SWE roles show "Questions for this role are coming soon."
  - **End lab** → see S5. If the lab page already has an End lab / complete action, hook into it. If not, add an "End lab" button below the last task.

### S3: Lens open (`S3_lens_open.png`)
- Header: "Interview Lens" with a "Collapse" control (→ back to `collapsed`).
- Sections in this fixed order:
  1. "Why it matters" (1 to 2 lines)
  2. Divider
  3. "Real interview questions": an accordion of 3 rows. Each row: company tag + prompt + chevron. Only one row open at a time.
  4. Progress text: "X of 3 reviewed".
- Click a row → expand it (S4). Click again → collapse it.

### S4: Question expanded (`S4_question_expanded.png`)
- When a question first expands, show only:
  - The prompt (bold)
  - "Try answering out loud first."
  - A **"Show key points"** button
- **Show key points** → reveal the 3 key points under the heading "Key points a strong answer covers", hide the button, add the question to `revealedQuestionIds`, and update "X of 3 reviewed".
- If the question has `relatedTaskId`, show a small link "You did this in Task 3". Clicking it scrolls the lab column to that task and briefly highlights it (about 1.5 seconds).
- Revealed state persists (re-expanding a reviewed question shows the key points straight away).

### S5: Lab complete, wrap-up (`S5_lab_complete_wrapup.png`)
- Triggered by **End lab**. Set `labCompleted = true`, panel = `wrapup`, and auto-open the Lens if it was collapsed. The top bar shows a "Completed" tag. Use the lab page's existing completion UI on the left if there is one; otherwise show "✓ Lab complete" and "You finished all 4 tasks."
- Lens content, in this order:
  1. "Say it on your resume" + the resume bullet in a box + **Copy** button
  2. "Say it in your interview" + the interview line in a box + **Copy** button
  3. Divider, then "Can you answer the 3 questions?"
  4. Primary button **"✓ I can answer these"**
  5. Secondary button **"Not yet, I need help"**
- The questions section is hidden here (optional: a small "Review questions" link that re-opens S3).
- **Copy** → copies text with `navigator.clipboard.writeText` (with a fallback), label changes to "Copied" for 2 seconds.
- **I can answer these** → save `previousSkillStatus`, set skill `sql-joins` to `interview-ready`, panel = `ready` (S6).
- **Not yet, I need help** → save `previousSkillStatus`, set skill to `needs-help`, push a `LensHandoffToPod3` object to `interviewLens.handoffs`, panel = `needs-help` (S7).

### S6: Interview-ready (`S6_interview_ready.png`)
- Centered check icon, "SQL joins is interview-ready", "Added to your plan".
- Toast at the bottom of the page for about 3 seconds: "✓ +1 interview-ready skill". Use the repo's toast component if it has one.
- Buttons: primary **"Back to my plan →"** (go to roadmap, S8), secondary **"Practice with a peer on Launchpad"** (go to Launchpad), and a small **"Undo"** link (restore `previousSkillStatus`, panel back to `wrapup`).

### S7: Sent to Launchpad (`S7_sent_to_launchpad.png`)
- Heading: "That's normal. A person can help."
- Text: "We'll share this with Launchpad so a peer or mentor knows where you're stuck:"
- A gray box generated from the handoff object: Skill, Lab, Role and companies, "Questions reviewed: X of 3".
- Buttons: primary **"Open Launchpad →"**, secondary **"Back to my plan"**.
- **Open Launchpad:** if Pod 3's Launchpad route exists, navigate there and pass the handoff (via shared state; don't modify Pod 3's page beyond optionally reading it). If it doesn't exist, create a minimal stub route `/launchpad` inside the Lens folder that shows "Launchpad (Pod 3)" and renders the latest handoff as a card. Clearly label it as a stub.

### S8: Roadmap updated (`S8_roadmap_updated.png`)
- Same existing roadmap page, now reflecting Lens state:
  - If `interview-ready`: SQL joins moves into "Strong" with a green "Interview-ready" tag.
  - If `needs-help`: SQL joins stays in "To learn" with a "Needs help" tag.
  - The finished lab appears under "Completed" (or the roadmap's equivalent).
  - Next up becomes "Deploy an API with Cloud Run" with the same Lens badge, and its Start lab opens the Cloud Run lab with its placeholder Lens content.
- Toast on arrival: "Your plan was updated" (only once, right after coming back from the Lens).
- Make these changes through the roadmap's existing data source or a thin overlay adapter. Don't fork or copy the roadmap page.

---

## 5. Component structure (suggested; adapt to repo conventions)

```
src/features/interview-lens/
  InterviewLensPanel.tsx      // the right-column panel; switches on panel state
  LensHeader.tsx              // title, collapse, role chip, company tags
  WhyItMatters.tsx
  QuestionAccordion.tsx       // rows + expand + reveal key points
  LensWrapUp.tsx              // S5
  LensReady.tsx               // S6
  LensNeedsHelp.tsx           // S7
  InlineHint.tsx              // the callout placed inside a lab task
  LensBadge.tsx               // the roadmap card badge
  LaunchpadStub.tsx           // only if Pod 3's page doesn't exist
  useLensState.ts             // state + localStorage persistence + reset
  roadmapAdapter.ts           // reads/writes skill status for the roadmap
  data/lensContent.ts
  README.md                   // how it works, how to reset, files touched
```

Mount points (the only places existing files should change):
1. Lab page layout: render `InterviewLensPanel` in a right column, and `InlineHint` inside the matching task.
2. Lab page End lab action: call the Lens `completeLab()` handler.
3. Roadmap Next up card: render `LensBadge`, and make sure Start lab points to the right lab.
4. Roadmap skills list: read the skill status overlay from `roadmapAdapter`.
5. Router: add `/launchpad` stub only if no Launchpad route exists.

---

## 6. Quality bar

- Visual style matches the existing Google Skills clone. The Lens should look like it belongs in the product, not like a wireframe.
- Use the repo's existing button, card, tag/chip and toast components where they exist.
- Accessibility: all interactive elements are real buttons or links, keyboard reachable, with visible focus. Accordion rows use `aria-expanded`. Toasts use `role="status"`.
- No console errors or warnings from your code during the demo path.
- Smooth but quick transitions (150 to 250ms) on expand/collapse. No flashy animation.
- Copy text must match Section 3.2 exactly. No em dashes in UI copy.

---

## 7. Acceptance checklist (verify each before you finish)

- [ ] `?resetLens=1` returns everything to the starting state.
- [ ] S1: Next up card shows the Lens badge; Start lab opens the BigQuery lab.
- [ ] S2: Lens is collapsed by default; inline hint appears inside Task 3; lab page looks unchanged for labs without Lens content.
- [ ] Inline hint "See questions" opens the Lens with Q1 expanded and scrolls to it.
- [ ] S3: Open Lens shows Why it matters + 3 collapsed questions + "0 of 3 reviewed". Collapse works.
- [ ] S4: Expanding a question shows only the prompt + "Show key points"; revealing shows 3 key points and updates the count; "You did this in Task 3" scrolls and highlights Task 3.
- [ ] S5: End lab switches the Lens to wrap-up; both Copy buttons copy and show "Copied".
- [ ] S6: "I can answer these" shows the ready state + toast; Undo works; Back to my plan opens the roadmap.
- [ ] S7: "Not yet, I need help" shows the handoff summary; Open Launchpad goes to Pod 3's page or the stub, showing the handoff data.
- [ ] S8: Roadmap shows SQL joins as Interview-ready (or Needs help), the lab under Completed, and Cloud Run as Next up with the badge.
- [ ] Cloud Run lab opens with its placeholder Lens (1 question + "More questions coming soon").
- [ ] State survives a page refresh at every step.
- [ ] Lint, type check and build pass. No changes to other pods' files except the listed mount points.

---

## 8. When you're done, reply with

1. Which branch you built on, and what you found in the repo (framework, routes, data sources).
2. Every file you created and every existing file you changed, with a one-line reason for each change.
3. How to run it locally, and the exact URL to start the demo from.
4. Anything you couldn't do or had to assume, especially about the roadmap, lab page or Launchpad.
5. Screenshots (or a short description) of S1 to S8 as built, if your environment allows it.
