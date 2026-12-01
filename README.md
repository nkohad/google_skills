# Google Skills prototype

> **This is the current version of the prototype: the `fresh-start` branch.**
> It keeps the broader user flows from the earlier version. What changed is the design, which now looks and feels more like Google Skills.

It's built in React and covers the homepage, Roadmap (including the builder), Launchpad (overview, mentors and pods), and the course and lab pages. Other pages are added as we need them. People, pods and progress are invented, and some course content is example content.

## Run it

```bash
git checkout fresh-start
cd app
npm install
npm run dev
```

## Folders

- `Current Snapshots/`: pages saved from the live site. The source of truth for how each page looks. Don't edit them.
- `app/`: the prototype (Vite + React).
- `why/`: decision records from the earlier plain HTML clones.

## Add a page

1. Make the screen in `app/src/screens/` and its styles in `app/src/styles/pages/` (import them in `index.css`).
2. Add its route in `app/src/App.jsx`.
3. In `app/src/components/nav.js`, give its nav item a `to` and add it to `PAGES`.

The earlier plain HTML clones are in git at `38ee6ff`, in `Playgrounds/`.
