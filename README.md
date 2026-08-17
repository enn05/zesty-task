# Frontend Developer Technical Assessment

All answers for this assessment are presented in **`index.html`** at the root of this repo. Start there — it links to every other section.

## How to view the answers

The pages use root-relative links (`/index.html`, `/pages/section2.html`) and fetch live JSON, so serve the folder over `http://` instead of double-clicking the file.

From the repo root, run any one of these:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open the URL it prints (e.g. <http://localhost:3000> or <http://localhost:8000>) and you'll land on `index.html`.

> Using VS Code? Right-click `index.html` → **Open with Live Server** works the same way.

## What's inside

| Page | Contents |
| --- | --- |
| [`index.html`](index.html) | **Section 1** — Live Content Fetching & String Manipulation. Reviews are fetched from the live feed, cleaned up, title-cased, truncated, and rendered as cards. |
| [`pages/section2.html`](pages/section2.html) | **Section 2** — Core Frontend Mechanics & Debugging. Modules 2.1–2.6, each with its CodePen link or inline answer. |

Supporting files:

- [`assets/scripts/index.js`](assets/scripts/index.js) — fetch + transform + render logic for Section 1
- [`assets/scripts/function.js`](assets/scripts/function.js) — answer for Module 2.5
- [`assets/styles/style.css`](assets/styles/style.css) — shared styles
- [`server/`](server/) — answer for Module 2.6 (see below)

## Module 2.6 — Local server

This one is a small Express app, so it runs on its own:

```bash
cd server
npm install
npm start
```

Then open <http://localhost:3000>. It pulls the customer brands feed, extracts the unique customer names, and renders them.
