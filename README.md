# Rust & Go Academy

A local-first learning app for Rust, Go, and backend engineering. Explore a structured curriculum, practice with quizzes and coding exercises, and see which topics you need to review.

## Features

- **Learn and Practice** to browse four tracks and answer multiple-choice questions with feedback for every option.
- **Challenges and Projects** to work through starter exercises and guided backend project briefs.
- **Library** to search explanations by topic, language, or keyword.
- **Progress** to see correct, missed, and untried questions by topic and launch focused practice.
- **Settings** to save your preferred practice track and editor line wrapping.

The curriculum allocates 1,000 planned questions across Rust (300), Go (300), backend engineering (350), and Rust–Go comparison (50). The current starter library includes 12 multiple-choice questions and two coding exercises.

## Getting started

Use Node.js 22.12 or newer and npm. From the repository root, run:

```bash
npm ci
npm run dev
```

Open [the local app](http://localhost:4173/) or use the URL printed in your terminal.

## Validate and preview

```bash
npm run validate:content
npm run build
npm run preview
```

Content validation checks the planned track totals and the structure of the authored quiz questions. The production build is written to `dist/`.

## Local data and offline use

The app uses React, TypeScript, Vite, and SQLite via `sql.js`. Quiz progress, editor drafts, and preferences stay in the browser. Clearing the site's data removes them.

Production builds include a service worker that caches the app and bundled learning content after the first successful load. Use the production preview to try offline access.

## Coding workspace status

The browser editor saves drafts and displays expected output and test plans. Tests show **Not run** while the native runner is pending. The planned Tauri desktop runner will use local Rust and Go toolchains to compile code and report actual results.
