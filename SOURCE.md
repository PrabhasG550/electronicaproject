# Source — External Dependencies (Team 12)

**Electronica** UI prototype dependencies, download URLs, and how each is used in this project.

**GitHub repository:** [https://github.com/PrabhasG550/electronicaproject](https://github.com/PrabhasG550/electronicaproject)

This project does **not** use Bootstrap, jQuery, or Material UI. Styling is plain CSS (`src/index.css`) with the bundled Continuum font files.

---

## Runtime dependencies (`package.json` → `dependencies`)

### 1. React

| | |
|---|---|
| **Package** | `react` (^19.1.0) |
| **Download / docs** | [https://www.npmjs.com/package/react](https://www.npmjs.com/package/react) |
| **Official site** | [https://react.dev](https://react.dev) |
| **Install** | `npm install react` (also installed via `npm install` in this repo) |

**How it works in this project:** React is the UI library. Every screen (`AttendeeScreens.jsx`, `HostScreens.jsx`), shared control (`components/ui.jsx`), and app shell (`App.jsx`) is a React component. Local UI state (forms, tabs, schedule checkbox) uses React hooks (`useState`, `useRef`, `useEffect`).

---

### 2. React DOM

| | |
|---|---|
| **Package** | `react-dom` (^19.1.0) |
| **Download / docs** | [https://www.npmjs.com/package/react-dom](https://www.npmjs.com/package/react-dom) |
| **Docs** | [https://react.dev/reference/react-dom](https://react.dev/reference/react-dom) |
| **Install** | `npm install react-dom` |

**How it works in this project:** `react-dom/client` mounts the React tree into `#root` in `index.html` via `src/main.jsx` (`createRoot(...).render(...)`). Without React DOM, the components would not appear in the browser.

---

### 3. React Router DOM

| | |
|---|---|
| **Package** | `react-router-dom` (^7.6.2) |
| **Download / docs** | [https://www.npmjs.com/package/react-router-dom](https://www.npmjs.com/package/react-router-dom) |
| **Official docs** | [https://reactrouter.com](https://reactrouter.com) |
| **Install** | `npm install react-router-dom` |

**How it works in this project:** Client-side routing between attendee and host screens. `App.jsx` declares `<Routes>` / `<Route>` for paths such as `/`, `/event`, `/checkout`, `/comm`, `/host`, `/finance`, `/comms/:eventId`. Navigation uses `useNavigate`, `useParams`, and `Navigate` (e.g. Comm Center access gate). Route `state` also drives the glass enter transition.

---

## Development dependencies (`devDependencies`)

### 4. Vite

| | |
|---|---|
| **Package** | `vite` (^6.3.5) |
| **Download / docs** | [https://www.npmjs.com/package/vite](https://www.npmjs.com/package/vite) |
| **Official site** | [https://vitejs.dev](https://vitejs.dev) |
| **Install** | `npm install -D vite` |

**How it works in this project:** Build tool and local dev server. `npm run dev` starts hot-reload at `http://localhost:5173`. `npm run build` outputs production assets to `dist/`. Configured in `vite.config.js`.

---

### 5. @vitejs/plugin-react

| | |
|---|---|
| **Package** | `@vitejs/plugin-react` (^4.5.2) |
| **Download / docs** | [https://www.npmjs.com/package/@vitejs/plugin-react](https://www.npmjs.com/package/@vitejs/plugin-react) |
| **Install** | `npm install -D @vitejs/plugin-react` |

**How it works in this project:** Enables React Fast Refresh and JSX transform inside Vite so `.jsx` files compile and update live during development.

---

### 6. Playwright (optional tooling)

| | |
|---|---|
| **Package** | `playwright` (^1.65.1) |
| **Download / docs** | [https://www.npmjs.com/package/playwright](https://www.npmjs.com/package/playwright) |
| **Official site** | [https://playwright.dev](https://playwright.dev) |
| **Install** | `npm install -D playwright` then `npx playwright install chromium` |

**How it works in this project:** Used only by `scripts/capture-finals.mjs` to take the FINAL mobile screenshots in `screenshots/final/`. **Not required** to run or demo the UI in a browser.

---

## Bundled local assets (not npm packages)

| Asset | Location | Role |
|-------|----------|------|
| Continuum fonts | `src/assets/fonts/*.ttf` | App typography via `@font-face` in `src/index.css` |
| Event poster / card art | `src/assets/*.jpg`, `*.png`, `*.svg` | Event flyer, payment mark, UI icons |

These ship inside the repo; no CDN download is required at runtime.

---

## Install all project dependencies

From the repository root:

```bash
npm install
```

That installs React, React DOM, React Router DOM, Vite, the React Vite plugin, and Playwright per `package.json` / `package-lock.json`.

---

## Summary

| Dependency | Role in Electronica |
|------------|---------------------|
| **React** | Component UI and hooks |
| **React DOM** | Browser mount |
| **React Router DOM** | Screen navigation |
| **Vite** | Dev server and production build |
| **@vitejs/plugin-react** | JSX / HMR for React |
| **Playwright** | Optional screenshot capture |

**GitHub:** [https://github.com/PrabhasG550/electronicaproject](https://github.com/PrabhasG550/electronicaproject)
