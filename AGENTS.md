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
- `privacidad.html`: Public Privacy Policy page (Política de Privacidad) specifically tailored for Google OAuth verification compliance and Google API Services User Data Policy, detailing data usage limitations, TLS encryption, Supabase RLS isolation, Google user rights, and contact information.
- `portal.html` + `portal.js`: Client login page.
- `dashboard.html` + `portal.js`: Client workspace page.
- `styles.css`: Shared stylesheet for all three pages.

## Conventions & Quirks

- **Shared `portal.js` routing & Supabase Auth**:
  - `portal.js` runs on both `portal.html` and `dashboard.html`, branching on DOM element presence (`#google-login-btn` vs. `#client-welcome`).
  - Autenticación real mediante **Supabase Auth con Google OAuth** (`@supabase/supabase-js` importado vía ESM desde `https://esm.sh/@supabase/supabase-js@2`).
  - Al iniciar sesión con `#google-login-btn`, se ejecuta `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { prompt: 'select_account' } } })`, donde `redirectTo` se construye dinámicamente con `new URL('dashboard.html', window.location.href).href` para compatibilidad con localhost y subrutas en GitHub Pages, y `prompt: 'select_account'` asegura que Google muestre siempre el selector de cuentas al autenticar.
  - En `dashboard.html`, el contenido principal permanece oculto (`#contenido-principal[hidden]`) mientras se valida la sesión con `supabase.auth.getUser()`. Si no hay usuario activo, redirige a `portal.html`.
  - Con sesión activa, consulta la tabla `client_portals` (`select client_name, approval_url, matrix_url, drive_url`) protegida mediante Row Level Security (RLS) en Supabase para vincular el UID/email autenticado con su portal respectivo.
  - Si la consulta a `client_portals` no devuelve datos (o falla), se ejecuta `supabase.auth.signOut()` y se redirige a `portal.html?error=unauthorized`, mostrando el mensaje de acceso no asignado.
  - Si devuelve datos, se muestra `#contenido-principal`, se inyecta el nombre del cliente en `#client-welcome` y se asignan dinámicamente las URLs a las tarjetas (`[data-tool="approval"]`, `[data-tool="matrix"]`, `[data-tool="drive"]`).
  - `#logout-btn` ejecuta `supabase.auth.signOut()` y redirige a `portal.html`.
- **No backend integrations en landing pública**:
  - `#contact-form` en `index.html` (`initContactForm` en `app.js`) valida entradas y renderiza un mensaje de confirmación local sin enviar solicitudes de red.
- **CSS Cascade Layers**: `styles.css` declares `@layer reset, tokens, base, layout, components, utilities;`. Place new rules inside the appropriate `@layer` block; unlayered rules will override layered ones.
- **Language & Theme**: All user-facing copy is in Spanish (`lang="es"`). Dark-mode only (`color-scheme: dark`, `--bg-base: #06070b`).
