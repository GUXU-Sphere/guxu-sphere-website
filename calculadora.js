import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://khjldgywdomxaifounzn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_HImdC48tSnVMmK-7ZTDyrg_kW2MpThA";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function authenticateCalculadora() {
  const appContainer = document.getElementById("calculadora-app");

  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      window.location.replace("portal.html");
      return false;
    }

    const { data, error } = await supabase
      .from("clients")
      .select(`
        id,
        client_services (
          is_active,
          services_catalog ( slug )
        )
      `)
      .maybeSingle();

    const hasAccess = !error && Boolean(
      data?.client_services?.some(
        (item) => item.is_active === true && item.services_catalog?.slug === "lot-calculator"
      )
    );

    if (!hasAccess) {
      if (appContainer) {
        appContainer.hidden = true;
      }
      window.location.replace("dashboard.html");
      return false;
    }

    if (appContainer) {
      appContainer.hidden = false;
    }
    return true;
  } catch (err) {
    console.error("Error al validar sesión en calculadora:", err);
    if (appContainer) {
      appContainer.hidden = true;
    }
    window.location.replace("dashboard.html");
    return false;
  }
}

function initCalculadoraLogic() {
  // 1. CONSTANTES
  // Para pares como GBPUSD, 1 Lote Estándar mueve aprox $10 por pip.
  const VALOR_PIP = 10;

  // 2. SELECCIÓN DE ELEMENTOS DEL DOM
  const inputs = {
    cap1: document.getElementById("cap1"),
    cap2: document.getElementById("cap2"),
    risk: document.getElementById("risk"),
    sl: document.getElementById("sl-input")
  };

  const btnCalcular = document.getElementById("btn-calcular");

  const outputs = {
    lot1: document.getElementById("res-lot-1"),
    risk1: document.getElementById("res-amount-1"),
    lot2: document.getElementById("res-lot-2"),
    risk2: document.getElementById("res-amount-2")
  };

  const labels = {
    acc1: document.getElementById("label-acc-1"),
    acc2: document.getElementById("label-acc-2")
  };

  // 3. FUNCIÓN DE FORMATO DE DINERO
  const formatoDinero = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2
  });

  // Función auxiliar: Cortar a 2 decimales sin redondear hacia arriba (Floor)
  function redondearAbajo(numero) {
    return Math.floor(numero * 100) / 100;
  }

  // 4. LÓGICA DE CÁLCULO
  function calcularRiesgo() {
    const capital1 = parseFloat(inputs.cap1.value) || 0;
    const capital2 = parseFloat(inputs.cap2.value) || 0;
    const porcentajeRiesgo = parseFloat(inputs.risk.value) || 0;
    const stopLoss = parseFloat(inputs.sl.value) || 0;

    // Validación básica: Evitar dividir por cero si el SL está vacío o es 0
    if (stopLoss === 0) {
      alert("El Stop Loss no puede ser 0");
      return;
    }

    // --- CÁLCULOS MATEMÁTICOS ---
    // Fórmula: Monto en Riesgo = Capital * (Porcentaje / 100)
    const riesgoMonetario1 = capital1 * (porcentajeRiesgo / 100);
    const riesgoMonetario2 = capital2 * (porcentajeRiesgo / 100);

    // Fórmula inicial (con todos los decimales)
    // Fórmula: Lotaje = Riesgo Monetario / (Stop Loss * Valor del Pip)
    const lotajeRaw1 = riesgoMonetario1 / (stopLoss * VALOR_PIP);
    const lotajeRaw2 = riesgoMonetario2 / (stopLoss * VALOR_PIP);

    // Lógica de protección de capital (Floor)
    const lotajeFinal1 = redondearAbajo(lotajeRaw1);
    const lotajeFinal2 = redondearAbajo(lotajeRaw2);

    // --- ACTUALIZACIÓN DE LA INTERFAZ ---
    // Lógica para Cuenta 1
    if (lotajeFinal1 < 0.01) {
      outputs.lot1.textContent = "0.01";
      outputs.lot1.classList.add("text-danger");
    } else {
      outputs.lot1.textContent = lotajeFinal1.toFixed(2);
      outputs.lot1.classList.remove("text-danger");
    }
    outputs.risk1.textContent = `${formatoDinero.format(riesgoMonetario1)} Risk`;

    // Lógica para Cuenta 2
    if (lotajeFinal2 < 0.01) {
      outputs.lot2.textContent = "0.01";
      outputs.lot2.classList.add("text-danger");
    } else {
      outputs.lot2.textContent = lotajeFinal2.toFixed(2);
      outputs.lot2.classList.remove("text-danger");
    }
    outputs.risk2.textContent = `${formatoDinero.format(riesgoMonetario2)} Risk`;

    // Actualizar los títulos con los pips confirmados
    labels.acc1.textContent = `Lotaje de Cuenta 1 para ${stopLoss} pips`;
    labels.acc2.textContent = `Lotaje de Cuenta 2 para ${stopLoss} pips`;
  }

  // 5. EVENT LISTENERS
  btnCalcular?.addEventListener("click", calcularRiesgo);

  inputs.sl?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") calcularRiesgo();
  });

  // --- 6. FUNCIONALIDAD DE COPIAR AL PORTAPAPELES ---
  const botonesCopiar = document.querySelectorAll(".btn-copy");

  botonesCopiar.forEach((boton) => {
    boton.addEventListener("click", () => {
      const targetId = boton.getAttribute("data-target");
      const textoACopiar = document.getElementById(targetId)?.textContent || "";

      navigator.clipboard
        .writeText(textoACopiar)
        .then(() => {
          const iconoOriginal = boton.innerHTML;
          boton.classList.add("copied");
          boton.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          `;

          setTimeout(() => {
            boton.classList.remove("copied");
            boton.innerHTML = iconoOriginal;
          }, 2000);
        })
        .catch((err) => {
          console.error("Error al copiar: ", err);
        });
    });
  });
}

async function init() {
  const isAuthorized = await authenticateCalculadora();
  if (isAuthorized) {
    initCalculadoraLogic();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
