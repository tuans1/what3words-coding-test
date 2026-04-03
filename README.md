# my-app — what3words autosuggest (React + Vite)

Demo app with a reusable autosuggest hook and compound UI for what3words-style input, built on a standard Vite + React + TypeScript setup.

## Prerequisites

- **Node.js** 20 LTS or newer (recommended; no `engines` field is enforced in this repo)
- **npm** (comes with Node)

## Install and run

```bash
npm install
```

### Environment variables

1. Copy `.env.example` to `.env`.
2. Set `**VITE_W3W_API_KEY**` to a valid [what3words API key](https://developer.what3words.com/public-api/docs#overview).
  Do not commit real keys; `.env` should stay local or secret-managed.

`VITE_URL` is listed in `.env.example` for convenience but is **not read by the app source** today (reserved for future use or local notes).

### Development server

```bash
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Production build

```bash
npm run build
npm run preview
```

`build` runs TypeScript project references then Vite. `preview` serves the production build locally.

## How to run tests

### Unit tests (Jest)

```bash
npm test
```

Coverage:

```bash
npm run test:cov
```

Tests cover the autosuggest helper and `useAutosuggest` (with mocked debounce and `fetch`). Jest uses `tsconfig.jest.json`; app build excludes `*.test.ts(x)`.

### End-to-end tests (Cypress)

**Headless** (starts the dev server, runs Cypress, then exits):

```bash
npm run e2e:local
```

**Interactive** (Cypress UI): start the app in one terminal, then:

```bash
npm run dev
```

In another terminal:

```bash
npm run cypress:open
```

The E2E spec stubs the autosuggest API and exercises type → list → select on the basic demo.

### Lint

```bash
npm run lint
```

## Assumptions, decisions, and deviations

There is no formal `requirements.md` in this repository. The items below are **documented technical choices** and **known trade-offs**. If you have an external interview or product brief, compare it explicitly to this section.


| Area            | Decision                                                                                                                                                                                                             |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **API**         | Autosuggest uses the public HTTP API (`/v3/autosuggest`) via `fetch`, not the full what3words JS SDK for the main path—keeps the bundle smaller. Types may still come from `@what3words/api`.                        |
| **UI**          | Custom compound autosuggest under `src/_shared/components/Input/autosuggest` plus demos (e.g. `AutosuggestField`), rather than relying only on the official embeddable React component from the what3words tutorial. |
| **Stack**       | Vite 8, React 19, TypeScript, Tailwind CSS v4 (Vite plugin), and SCSS colocated with the autosuggest module (`style.scss` imported from the barrel).                                                                 |
| **Testing**     | Jest + Testing Library for hooks/helpers; Cypress for a basic autosuggest flow with network interception.                                                                                                            |
| **Environment** | Vite `import.meta.env` is used in app-facing components (e.g. `AutosuggestField`). The hook accepts `apiKey` explicitly so unit tests do not need `import.meta` (avoids ts-jest / `TS1343` issues).                  |


**Accessibility (WCAG 2.1 AA):** Full WAI-ARIA combobox / listbox patterns, robust keyboard navigation (e.g. Tab from input to suggestions without blur clearing the field), and complete screen-reader announcements for loading and errors are **not fully implemented**—treated as follow-up work, not a silent guarantee.

**Performance:** Acceptable for small demos; refer to `AI_LOG.md` for notes on stable callbacks and optional memoization if the list or parent re-renders grow.

## References and public template

### what3words documentation

- [Autosuggest API](https://developer.what3words.com/public-api/docs#autosuggest)
- [Matching what3words address format](https://developer.what3words.com/tutorial/detecting-if-text-is-in-the-format-of-a-3-word-address#matching-what3words-address-format)
- [JavaScript autosuggest component tutorial](https://developer.what3words.com/tutorial/javascript-autosuggest-component#add-the-ui-component)

### Project scaffold

This project is based on the standard **Vite + React + TypeScript** template produced by `npm create vite@latest` (React + TypeScript option).

- [Vite — Getting started](https://vite.dev/guide/)
- [create-vite `template-react-ts` (source)](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts)

There is no separate public URL for an employer-specific “Template Interview” zip; treat the above as the baseline scaffold reference.