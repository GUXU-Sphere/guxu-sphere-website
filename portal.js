import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://khjldgywdomxaifounzn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_HImdC48tSnVMmK-7ZTDyrg_kW2MpThA";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function getRedirectUrl(page) {
  return new URL(page, window.location.href).href;
}

const SERVICE_ICONS = {
  approval: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M9 12L11 14L15 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.8" />
    </svg>`,
  matrix: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.8" />
      <path d="M3 10H21M9 10V20M15 10V20" stroke="currentColor" stroke-width="1.8" />
    </svg>`,
  drive: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 7C3 5.89543 3.89543 5 5 5H9.5L11.5 7H19C20.1046 7 21 7.89543 21 9V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17V7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
    </svg>`,
  calculadora: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <line x1="8" y1="6" x2="16" y2="6" />
      <line x1="16" y1="14" x2="16" y2="18" />
      <path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01" />
    </svg>`,
  default: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>`
};

function getSafeServiceLink(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();

  // Enlace relativo interno (ej. 'calculadora.html', sin :// y sin empezar con //)
  if (!trimmed.includes("://") && !trimmed.startsWith("//")) {
    return {
      href: trimmed,
      target: "_self",
      rel: null
    };
  }

  // Enlace externo: validar protocolo https
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return {
        href: parsed.href,
        target: "_blank",
        rel: "noopener noreferrer"
      };
    }
  } catch (_) {
    return null;
  }

  return null;
}

function resolveTileColor(tag, index) {
  const normalizedTag = (tag || "").toLowerCase().trim();
  if (normalizedTag.includes("cyan") || normalizedTag.includes("approval")) return "tile-cyan";
  if (normalizedTag.includes("gold") || normalizedTag.includes("matrix") || normalizedTag.includes("estrategia")) return "tile-gold";
  if (normalizedTag.includes("coral") || normalizedTag.includes("drive") || normalizedTag.includes("activo")) return "tile-coral";

  const palette = ["tile-cyan", "tile-gold", "tile-coral"];
  return palette[index % palette.length];
}

async function fetchClientServices() {
  return await supabase
    .from("clients")
    .select(`
      client_name,
      client_services (
        custom_url,
        sort_order,
        services_catalog ( slug, title, description, tag, default_url )
      )
    `)
    .maybeSingle();
}

async function initLoginPage() {
  const loginBtn = document.getElementById("google-login-btn");
  if (!loginBtn) return;

  const errorBox = document.getElementById("login-error");
  const urlParams = new URLSearchParams(window.location.search);

  if (urlParams.get("error") === "unauthorized" && errorBox) {
    errorBox.hidden = false;
    errorBox.textContent =
      "Tu cuenta de Google no tiene un portal de cliente asignado. Contáctanos para habilitar tu acceso.";
  }

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data, error } = await fetchClientServices();

      if (data && !error && data.client_services?.length) {
        window.location.replace("dashboard.html");
        return;
      }

      if (errorBox) {
        errorBox.hidden = false;
        errorBox.textContent =
          "Tu cuenta de Google no tiene un portal de cliente asignado. Contáctanos para habilitar tu acceso.";
      }
    }
  } catch (err) {
    console.error("Error al verificar sesión en portal:", err);
  }

  loginBtn.addEventListener("click", async () => {
    try {
      loginBtn.setAttribute("disabled", "true");
      const redirectTo = getRedirectUrl("dashboard.html");
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: { prompt: "select_account" }
        }
      });
      if (error) {
        throw error;
      }
    } catch (err) {
      console.error("Error al iniciar sesión con Google:", err);
      if (errorBox) {
        errorBox.hidden = false;
        errorBox.textContent =
          err.message || "Error al conectar con Google. Por favor, intenta nuevamente.";
      }
      loginBtn.removeAttribute("disabled");
    }
  });
}

async function initDashboardPage() {
  const welcomeEl = document.getElementById("client-welcome");
  if (!welcomeEl) return;

  const mainContent = document.getElementById("contenido-principal");
  const servicesGrid = document.getElementById("services-grid");
  const logoutBtn = document.getElementById("logout-btn");

  logoutBtn?.addEventListener("click", async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    } finally {
      window.location.href = "portal.html";
    }
  });

  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      window.location.replace("portal.html");
      return;
    }

    const { data, error } = await fetchClientServices();

    if (error || !data || !data.client_services?.length) {
      console.warn("Sin registros de cliente o servicios asignados:", error);
      await supabase.auth.signOut();
      window.location.replace("portal.html?error=unauthorized");
      return;
    }

    welcomeEl.textContent = data.client_name || "Cliente GUXU Sphere";

    const sortedServices = [...data.client_services].sort((a, b) => {
      const orderA = a.sort_order ?? 0;
      const orderB = b.sort_order ?? 0;
      return orderA - orderB;
    });

    if (servicesGrid) {
      servicesGrid.innerHTML = "";

      sortedServices.forEach((item, index) => {
        const catalog = item.services_catalog || {};
        const finalUrl = item.custom_url || catalog.default_url;
        const linkConfig = getSafeServiceLink(finalUrl);

        if (!linkConfig) {
          console.warn("URL descartada por seguridad o formato inválido:", finalUrl, catalog);
          return;
        }

        const slug = (catalog.slug || "").toLowerCase();
        const tileColorClass = resolveTileColor(catalog.tag, index);
        const iconSvg = SERVICE_ICONS[slug] || SERVICE_ICONS.default;

        const card = document.createElement("a");
        card.className = `dashboard-tile ${tileColorClass}`;
        card.href = linkConfig.href;
        card.target = linkConfig.target;
        if (linkConfig.rel) {
          card.rel = linkConfig.rel;
        }
        if (slug) {
          card.setAttribute("data-tool", slug);
        }

        const iconWrapper = document.createElement("div");
        iconWrapper.className = "tile-icon";
        iconWrapper.setAttribute("aria-hidden", "true");
        iconWrapper.innerHTML = iconSvg.trim();

        const titleEl = document.createElement("h2");
        titleEl.textContent = catalog.title || "Servicio GUXU";

        const descEl = document.createElement("p");
        descEl.textContent = catalog.description || "";

        const statusEl = document.createElement("span");
        statusEl.className = "tile-status";
        const isExternal = linkConfig.target === "_blank";
        statusEl.textContent = isExternal ? "Disponible · Abrir ↗" : "Disponible · Abrir →";

        card.appendChild(iconWrapper);
        card.appendChild(titleEl);
        card.appendChild(descEl);
        card.appendChild(statusEl);

        servicesGrid.appendChild(card);
      });
    }

    if (mainContent) {
      mainContent.hidden = false;
    }
  } catch (err) {
    console.error("Error al validar acceso al dashboard:", err);
    try {
      await supabase.auth.signOut();
    } catch (_) {}
    window.location.replace("portal.html?error=unauthorized");
  }
}

initLoginPage();
initDashboardPage();
