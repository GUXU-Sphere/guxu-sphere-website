import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://khjldgywdomxaifounzn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_HImdC48tSnVMmK-7ZTDyrg_kW2MpThA";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function getRedirectUrl(page) {
  return new URL(page, window.location.href).href;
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
      const { data: portal, error } = await supabase
        .from("client_portals")
        .select("client_name, approval_url, matrix_url, drive_url")
        .maybeSingle();

      if (portal && !error) {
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

    const { data: portalData, error: portalError } = await supabase
      .from("client_portals")
      .select("client_name, approval_url, matrix_url, drive_url")
      .maybeSingle();

    if (portalError || !portalData) {
      console.warn("Sin registro de cliente asignado para el usuario:", portalError);
      await supabase.auth.signOut();
      window.location.replace("portal.html?error=unauthorized");
      return;
    }

    welcomeEl.textContent = portalData.client_name || "Cliente GUXU Sphere";

    const approvalLink = document.querySelector('[data-tool="approval"]');
    if (approvalLink && portalData.approval_url) {
      approvalLink.href = portalData.approval_url;
    }

    const matrixLink = document.querySelector('[data-tool="matrix"]');
    if (matrixLink && portalData.matrix_url) {
      matrixLink.href = portalData.matrix_url;
    }

    const driveLink = document.querySelector('[data-tool="drive"]');
    if (driveLink && portalData.drive_url) {
      driveLink.href = portalData.drive_url;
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
