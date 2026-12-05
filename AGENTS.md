# AGENTS.md

Static multi-page website for **GUXU Sphere** (vanilla HTML, CSS, and ES modules; no build step, no bundler, no backend, no package manager).

## Local Development & Verification

- **Serve over HTTP**: `app.js` and `portal.js` are loaded as `<script type="module">`. Opening `.html` files via `file://` will fail module/CORS checks. Run a local server from the repo root:
  ```bash
  python3 -m http.server 8080
  ```
- **No automated tests or linters**: There is no `package.json`, test runner, or build script. Verify changes in a browser across all three pages (`index.html`, `portal.html`, `dashboard.html`) and check the browser console for errors.

## Architecture & Entrypoints

- `index.html` + `app.js`: Public landing page (interactive command console tabs, solution blueprint configurator, case study filter & `<dialog>` modal, scroll reveal, background neural canvas, and contact form).
- `portal.html` + `portal.js`: Client login page.
- `dashboard.html` + `portal.js`: Client workspace page.
- `styles.css`: Shared stylesheet for all three pages.

## Conventions & Quirks

- **Shared `portal.js` routing**: `portal.js` runs on both `portal.html` and `dashboard.html`, branching on DOM element presence (`#portal-login-form` vs. `#client-welcome`). Keep those IDs intact or update both HTML and JS together.
- **Client-side demo auth**: `portal.js` checks hardcoded `DEMO_CREDENTIALS` (`Reumatología Huánuco` / `12345`) and stores the active user in `sessionStorage` under `guxu_client_session`. `dashboard.html` redirects to `portal.html` if unset; `portal.html` redirects to `dashboard.html` if already set.
- **No backend integrations**:
  - `#contact-form` in `index.html` (`initContactForm` in `app.js`) validates inputs and renders a local confirmation message without sending network requests.
  - Dashboard tiles in `dashboard.html` link to external tools (Content Approval Dashboard, Content Matrix, and Drive folder) in new tabs.
- **CSS Cascade Layers**: `styles.css` declares `@layer reset, tokens, base, layout, components, utilities;`. Place new rules inside the appropriate `@layer` block; unlayered rules will override layered ones.
- **Language & Theme**: All user-facing copy is in Spanish (`lang="es"`). Dark-mode only (`color-scheme: dark`, `--bg-base: #06070b`).
