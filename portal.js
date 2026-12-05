const DEMO_CREDENTIALS = {
  username: "Reumatología Huánuco",
  password: "12345"
};

const SESSION_KEY = "guxu_client_session";

function initLoginPage() {
  const form = document.getElementById("portal-login-form");
  if (!form) return;

  if (sessionStorage.getItem(SESSION_KEY) === DEMO_CREDENTIALS.username) {
    window.location.replace("dashboard.html");
    return;
  }

  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const errorBox = document.getElementById("login-error");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const userValue = String(usernameInput?.value || "").trim();
    const passValue = String(passwordInput?.value || "");

    if (userValue === DEMO_CREDENTIALS.username && passValue === DEMO_CREDENTIALS.password) {
      sessionStorage.setItem(SESSION_KEY, userValue);
      window.location.href = "dashboard.html";
      return;
    }

    if (errorBox) {
      errorBox.hidden = false;
      errorBox.textContent = "Usuario o contraseña incorrectos. Verifica las credenciales de prueba.";
    }
    passwordInput?.focus();
  });
}

function initDashboardPage() {
  const welcomeEl = document.getElementById("client-welcome");
  if (!welcomeEl) return;

  const activeUser = sessionStorage.getItem(SESSION_KEY);
  if (!activeUser) {
    window.location.replace("portal.html");
    return;
  }

  welcomeEl.textContent = activeUser;

  const logoutBtn = document.getElementById("logout-btn");
  logoutBtn?.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "portal.html";
  });
}

initLoginPage();
initDashboardPage();
