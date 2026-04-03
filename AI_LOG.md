# AI collaboration log — What3words autosuggest work

This document records questions and outcomes from working with an AI coding assistant. **The goal is to lead with my own design and refactoring ideas**, then use the assistant for analysis, second opinions, and implementation details—not to outsource thinking entirely.

---

## Table of contents

- [Q&A](#qa)
- [Implementation (code generation)](#implementation-code-generation)

---

## Q&A

Each item is **Question** → **Answer** (conceptual or advisory only).

---

### Q1 — Refactor patterns and bundle goals

**Question**  
My standards: clean, readable, modular code; small functions; lean bundle. I built a first version of the autosuggest UI and want to split it up. I am considering hooks, atomic components, container/presenter, compound components, callbacks, a configurable `///` prefix, loading/error handling, SVG icons, and `fetch`. For _this_ codebase, which patterns should I apply, and which should I avoid forcing?

**Answer**

- **Apply:** a custom hook for state, debounce, fetch, blur validation, and timeout cleanup; small presentational pieces (field, list, inline error, icons); a thin API wrapper for easier mocking in tests; pure helpers for the `///` prefix and fragment parsing.
- **Avoid:** compound-component ceremony if the UX flow is fixed—it adds complexity without clear benefit; heavy UI libraries used only for a spinner or list.
- **Watch:** async cleanup (abort/clear timeouts) so state is not updated after unmount.
- **Shape:** logic layer (hook + helpers + API) vs UI layer (input, list, error) is a good split.

---

### Q2 — AbortController lifecycle in the hook

**Question**  
I plan to: (1) store `AbortController` in a `useRef` so it survives renders; (2) on each debounced keystroke, abort any in-flight request, create a new controller, and assign it to the ref; (3) pass `signal` into the thin API / `fetch`; (4) in `catch`, treat `AbortError` as silent (no user-facing error); (5) abort again in `useEffect` cleanup on unmount. Is this sequence correct?

**Answer**  
Yes. The ref avoids recreating the controller every render; abort-before-new-request prevents stale responses; passing `signal` through the API layer is correct; ignoring `AbortError` avoids flashing errors on cancellation; cleanup on unmount prevents updates after unmount.

---

### Q3 — Regex for substring `word.word.word`

**Question**  
I need validation where a string is valid if it **contains** a substring matching `{words}.{words}.{words}`. Expected behavior:

| Input           | Valid |
| --------------- | ----- |
| `\_@%@%(a.b.c`  | yes   |
| `\_@%@%(a.b.cz` | yes   |
| `a..b.c`        | no    |
| `a.b.n..c`      | yes   |
| `a.b`           | no    |

What regex fits, and what does “word” mean here?

**Answer**

- **Meaning:** “Valid” = there exists a substring of three segments separated by **single** dots. With your examples, `{words}` maps naturally to JS `\w+` (`[A-Za-z0-9_]`).
- **Test only:** `/\w+\.\w+\.\w+/` with `.test(str)`.
- **Capture groups:** `/(\w+)\.(\w+)\.(\w+)/` with `.exec` / `match`.
- **Caveats:** `\w` is not “English dictionary words”; use `[a-z]+` + `i` if the product is letters-only. Regex only checks shape—real what3words validity still needs the API.

---

### Q4 — Vietnamese diacritics in the same pattern

**Question**  
How do I extend validation so segments with Vietnamese diacritics (e.g. ă, ơ, ữ) are treated as valid “words”?

**Answer**  
`\w` does not include those letters. Use **Unicode property escapes** with the **`u` flag**, e.g. letters only: `/(\p{L}+)\.(\p{L}+)\.(\p{L}+)/u`. If digits/underscore are still allowed: `/([\p{L}\p{N}_]+)\.([\p{L}\p{N}_]+)\.([\p{L}\p{N}_]+)/u`. The `u` flag is required. Most typed input is NFC—`\p{L}` is usually enough; NFD may need `\p{M}` for combining marks. Extending to Vietnamese is an **app rule**, not the same as official what3words API validity.

---

### Q5 — Flat `autosuggest` folder vs subfolders

**Question**  
Under `shared/.../autosuggest`, everything lives in one folder (~10 files: one hook, barrel, rest `Autosuggest*.tsx`). Is that OK, or should I split `components/`, `hooks/`, `helpers/`, etc.?

**Answer**  
For this size, a **flat folder is fine** and common: one feature, prefixed filenames, easy search. **Split when** you add multiple hooks, adapters/data sources, many pure helpers, shared types used everywhere, or the file list gets hard to scan (~15–20+). A typical later layout: `components/`, `hooks/useAutosuggest.ts`, `lib/` or `adapters/`, `index.ts` as the public API. Subfolders lengthen imports unless consumers only import from the barrel.

---

### Q6 — Why wrap hook tests in `act()`?

**Question**  
In `useAutosuggest.test.ts`, why wrap calls (e.g. `onSelectSuggestion`) in `act()`?

**Answer**  
Those handlers run multiple `setState` calls. `act()` tells React to flush updates before the next line so assertions see the committed state and you avoid “should be wrapped in act(...)” warnings. Even when updates are synchronous, React Testing Library recommends wrapping user-driven state changes in `act()`.

---

### Q7 — Jest / `import.meta` error (explanation)

**Question**  
Tests failed with `TS1343: The 'import.meta' meta-property is only allowed when...` inside the hook. Why?

**Answer**  
`ts-jest` compiles the hook with a TS config that is not the same as Vite’s; `import.meta` is a Vite/ESM concern. The **fix** (see **I7** under Implementation below) is to keep `import.meta.env` only in Vite-bundled files and pass `apiKey` explicitly into the hook from the component; tests pass `apiKey: "test-api-key"` and never touch `import.meta`.

---

### Q8 — Code quality vs stated expectations

**Question**  
Expectations: clean, readable, modular; small functions; lean bundle. Does the current source meet them?

**Answer**  
**Mostly** on modularity and readability; type-only imports from `@what3words/api` help the bundle. **Gaps:** `useAutosuggest` is still large for a “small functions” bar—extract paste/abort helpers; unused dependencies (`lodash.debounce`, unused w3w packages) add noise; watch for a possible bug if `data.suggestions` is read with `.length` after a path that can still be undefined. Run `npm run build` and optionally a chunk visualizer for hard numbers.

---

### Q9 — Naming in `useAutosuggest`

**Question**  
Are variable and function names in `useAutosuggest` easy to read and semantically accurate?

**Answer**  
Mostly yes for options and event handlers. **Tighten:** `selectedSuggestion` holds a words **string**, not an object → consider `selectedWords` / `selectedAddress`; `fetchFunc` → `fetchAutosuggest` or similar; `timeoutRef` only clears the error banner → name it after that; distinguish internal error reporting from the `onError` prop; `isInputDirty` may clash with form “dirty” semantics—narrow the name or document. `isLoading` vs `loading` is convention only.

---

### Q10 — How to document the hook for other developers

**Question**  
How should I document `useAutosuggest` and related types so consumers do not have to read the whole file—especially non-obvious behavior?

**Answer**  
Prefer **JSDoc/TSDoc** on the hook, options, and return type: required `apiKey`; which handlers must be wired to `<input>`; when the API runs; abort behavior; focus/blur rules; error auto-dismiss. Call out **paste** and **blur** edge cases explicitly so docs stay aligned with code.

---

### Q11 — WCAG 2.1 AA for the widget

**Question**  
Requirements: labels, keyboard navigation, screen reader support, focus management. Do the hook and built UI meet WCAG 2.1 AA?

**Answer**  
**Not fully.** Risks: optional `label`; **Tab from input to suggestion buttons triggers blur**, which clears the field before keyboard users can select (mouse path uses `mousedown` + `preventDefault`); no full combobox/listbox ARIA (`aria-controls`, `aria-expanded`, `aria-activedescendant`, etc.); errors and loading are not consistently announced (`role="alert"` / `aria-live`, `aria-busy`). The hook is headless—**accessibility is owned by the UI layer** (APG combobox pattern, blur only when focus leaves the widget, etc.).

---

### Q12 — Performance and minimal re-renders

**Question**  
Goal: efficient rendering and minimal unnecessary re-renders. Does the implementation satisfy that?

**Answer**  
**Fine for a small demo** (few fields, short lists). **Improvements:** stabilize `clearDebounceTimer` in `useDebounce` (e.g. `useCallback`) so dependent callbacks do not churn identities; stabilize parent `onSelect` / `onError` with `useCallback`; avoid a new inline `onClick` per suggestion row if lists grow (single handler + id/data attribute, or `memo`). The hook returning a new object each render is OK until heavily memoized children depend on referential equality. Virtualize only if lists become very large.

---

## Implementation (code generation)

Each item is **Request** → **Delivered** (what was generated or changed in the repo).

---

### I1 — Compound component API names

**Request**  
Rename exports so usage matches conventional compound naming (`Autosuggest.Input`, `Autosuggest.InputWrapper`, …).

**Delivered**

- Barrel (`autosuggest/index.ts`): default export `Autosuggest`; subcomponents exposed as `Autosuggest.Input`, etc.
- Consumers (e.g. former `TestInputDropdown`): import `Autosuggest`; JSX updated from `<AutosuggestInput.*>` to `<Autosuggest.*>`.
- TypeScript check after renames.

---

### I2 — Reuse examples (`TestReuseAutosuggest`)

**Request**  
Add examples that show easy reuse of the shared autosuggest input.

**Delivered**

- `AutosuggestField`: wraps `useAutosuggest` + compound UI; props include `label`, `placeholder`, `prefix`, `debounceMs`, `onSelect`, `renderStatus`.
- Demos: basic with status, without status, custom prefix/debounce/`onSelect`.
- Reuse path: import `AutosuggestField` instead of re-wiring hook + compound markup.

---

### I3 — File, component, and CSS naming (BEM)

**Request**  
Align component names, filenames, and styles with conventions; update `App.css` and autosuggest styles.

**Delivered**

- PascalCase + `Autosuggest` prefix on files (e.g. avoid generic `Loading.tsx` → `AutosuggestLoading.tsx`).
- CSS: BEM block `autosuggest`; migrate from `what3words-autosuggest-*` class names.
- Public compound API unchanged for consumers via barrel exports.

---

### I4 — SCSS module colocation

**Request**  
Add Sass, use nested SCSS for autosuggest, path like `src/_shared/components/Input/autosuggest/style.scss`.

**Delivered**

- `npm install -D sass` (Vite compiles `.scss` on import).
- `style.scss`: nested BEM under `.autosuggest` (`&__input-wrapper`, `&__items`, …).
- `index.ts` imports `./style.scss` so styles ship with the module.
- Autosuggest rules removed from `App.css` (leave a short comment if desired).
- `npm run build` verified.

---

### I5 — Split helpers, types, defaults, structured errors

**Request**  
Move helpers, types, and defaults out of `useAutosuggest.ts`; replace raw string errors with a clearer error model.

**Delivered**  
_(Tracked in the repo: e.g. `autosuggest.helper.ts`, definitions/types modules, error shape—see current `src/_shared/components/Input/autosuggest/`.)_

---

### I6 — Jest unit tests (AAA)

**Request**  
Unit-test `useAutosuggest` and `autosuggest.helper` with Jest, Arrange–Act–Assert, names easy to refactor.

**Delivered**

- **Config:** `jest.config.cjs` (jsdom, ts-jest), `jest.setup.ts` (`@testing-library/jest-dom`), `tsconfig.jest.json`, exclude `*.test.ts(x)` from app `tsc` build in `tsconfig.app.json`.
- **Scripts/deps:** `package.json` — `"test": "jest"`; jest, ts-jest, RTL, jsdom types as needed.
- **`autosuggest.helper.test.ts`:** cases for `extractWhat3wordsFragment` (segments, trim, short input, empty, `..`, mixed text, no match, invalid segments).
- **`useAutosuggest.test.ts`:** mock `useDebounce` to run immediately; mock `globalThis.fetch`; cases for initial state, no fetch without fragment, URL, suggestions, HTTP error, select, focus/blur/paste paths.
- **Run:** `npm test`; `npm run build` still OK.
- **Note:** IDE may still underline `describe`/`expect` if IntelliSense only uses `tsconfig.app.json`; Jest uses `tsconfig.jest.json`.

---

### I7 — Jest import.meta fix

**Request**  
Fix test run failure `TS1343` on `import.meta.env` inside the hook.

**Delivered**

- Hook options require `apiKey` (no `import.meta` inside hook).
- Vite-only: `AutosuggestField` (or similar) passes `apiKey: apiKey ?? import.meta.env.VITE_...`.
- Tests call `useAutosuggest({ apiKey: "test-api-key" })`.

---

### I8 — Cypress E2E (basic autosuggest flow)

**Request**  
E2E: open basic example, type, see list, pick item, input shows selected value; mock autosuggest API; wire Cypress in this project.

**Delivered**

- **Deps/scripts:** `cypress`, `start-server-and-test`; `cypress:open`, `cypress:run`, `e2e` (dev server + headless).
- **`cypress.config.ts`:** `baseUrl`, spec pattern, e.g. `video: false`, env warnings addressed as needed.
- **`cypress/support/e2e.ts`:** Cypress types.
- **Fixture:** e.g. `w3w-autosuggest.json` with sample suggestions (`filled.count.lamp`).
- **App:** `data-testid="autosuggest-list"`, `data-testid="autosuggest-item"` (stable selectors).
- **Spec:** e.g. `cypress/e2e/autosuggest-basic.cy.ts` — intercept `GET **/v3/autosuggest*`, type into `#w3w-basic`, wait for alias, click item, assert `///filled.count.lamp`.
- **ESLint:** ignore `cypress/` if required.
- **Run:** `npm run e2e`; first-time `npx cypress install` if needed.

---

### I9 — ESLint ignore for Cypress (if applied)

**Request**  
_(Part of Cypress setup.)_

**Delivered**  
`eslint.config.js` — `globalIgnores` includes `cypress` (or equivalent).

---

## Document history

- Split into **Q&A** vs **implementation** so questions read as Q→A and code work reads as request→delivered artifacts.

