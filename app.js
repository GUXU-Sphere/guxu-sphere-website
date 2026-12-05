const CASE_STUDIES = {
  "neural-ops": {
    category: "IA & Automatización",
    badgeClass: "badge-cyan",
    title: "Copiloto de Riesgo & Onboarding Autónomo",
    subtitle: "Fintech B2B · Orquestación multi-agente sobre infraestructura privada",
    metrics: [
      { value: "-68%", label: "Reducción en tiempo de onboarding" },
      { value: "4.2x", label: "Capacidad operativa sin ampliar equipo" }
    ],
    challenge:
      "El equipo comercial y de cumplimiento dedicaba más de 40 minutos por expediente validando documentos manualmente, cruzando datos con CRM y respondiendo dudas técnicas frecuentes.",
    solution:
      "Construimos un pipeline de agentes autónomos con extracción OCR + LLM, verificación sobre base vectorial privada (RAG) y sincronización directa vía webhooks hacia su ERP y WhatsApp Business."
  },
  "venture-saas": {
    category: "Inversiones & Venture",
    badgeClass: "badge-gold",
    title: "Co-inversión & Lanzamiento de SaaS Vertical",
    subtitle: "Venture Building · Capital Pre-Seed + Tech-for-Equity",
    metrics: [
      { value: "90 días", label: "De tesis inicial a clientes de pago" },
      { value: "3.8x", label: "Incremento de valuación en 10 meses" }
    ],
    challenge:
      "Fundadores con profundo conocimiento de industria contaban con tracción comercial temprana pero carecían de arquitectura técnica escalable y capital para completar su MVP.",
    solution:
      "Estructuramos una alianza híbrida de inversión semilla + equipo senior de ingeniería IA. Diseñamos el producto multi-tenant, definimos unit economics y preparamos el data room para su siguiente ronda."
  },
  "social-engine": {
    category: "Redes Sociales & Contenido",
    badgeClass: "badge-coral",
    title: "Motor de Contenido Vertical + Embudo DM",
    subtitle: "Marca & E-commerce · Producción asistida por IA y conversión orgánica",
    metrics: [
      { value: "12.4M", label: "Visualizaciones orgánicas mensuales" },
      { value: "+340%", label: "Incremento en leads calificados" }
    ],
    challenge:
      "La marca dependía al 100% de pauta pagada con CAC creciente y publicaba contenido sin consistencia narrativa ni sistema de captura en redes sociales.",
    solution:
      "Desplegamos un motor de 24 piezas mensuales en formato corto (Reels, TikTok y YouTube Shorts) con análisis predictivo de hooks, postproducción automatizada y flujos DM que agendan llamadas automáticamente."
  }
};

const STAGE_LABELS = {
  startup: "Startup / Lanzamiento",
  scale: "Empresa en Escala",
  creator: "Marca / Creador Pro"
};

const HORIZON_CONFIG = {
  sprint: { label: "30 Días · Ejecución Ágil", mode: "Sprint Cerrado / Setup Inicial" },
  quarter: { label: "90 Días · Escala Medible", mode: "Retainer Trimestral + KPIs" },
  partner: { label: "12 Meses · Socio Estratégico", mode: "Alianza Integral / Híbrido Equity" }
};

function initMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (!toggle || !drawer) return;

  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    drawer.hidden = true;
  };

  toggle.addEventListener("click", () => {
    const isExpanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isExpanded));
    drawer.hidden = isExpanded;
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) {
      closeMenu();
      toggle.focus();
    }
  });
}

function initConsoleTabs() {
  const tabs = Array.from(document.querySelectorAll("[data-console-tab]"));
  const panels = Array.from(document.querySelectorAll(".console-panel"));
  if (!tabs.length) return;

  const activateTab = (tab) => {
    const targetKey = tab.dataset.consoleTab;
    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });

    panels.forEach((panel) => {
      const match = panel.id === `panel-${targetKey}`;
      panel.classList.toggle("is-active", match);
      panel.hidden = !match;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const offset = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + offset + tabs.length) % tabs.length];
      activateTab(next);
      next.focus();
    });
  });
}

function buildBlueprint({ services, stage, horizon }) {
  const hasIA = services.has("ia");
  const hasInvest = services.has("invest");
  const hasSocial = services.has("social");
  const count = services.size;

  let title = "Ecosistema Integral GUXU Sphere";
  let summary =
    "Combinación sincronizada para construir tecnología propietaria, respaldar el crecimiento con capital estratégico y captar demanda masiva en redes.";

  if (count === 1) {
    if (hasIA) {
      title = "Arquitectura & Automatización con IA";
      summary = `Infraestructura inteligente diseñada para ${STAGE_LABELS[stage]}, enfocada en eliminar trabajo manual y acelerar conversión.`;
    } else if (hasInvest) {
      title = "Programa Venture & Capital Estratégico";
      summary = `Evaluación de tesis, estructuración financiera y posible esquema híbrido capital + ingeniería para ${STAGE_LABELS[stage]}.`;
    } else if (hasSocial) {
      title = "Motor Omnicanal de Contenido Social";
      summary = `Sistema de producción vertical y embudos conversacionales pensado para posicionar y monetizar audiencia en ${STAGE_LABELS[stage]}.`;
    }
  } else if (hasIA && hasSocial && !hasInvest) {
    title = "Ecosistema IA + Motor de Crecimiento Social";
    summary =
      "Combinación ideal para lanzar o escalar un producto digital captando demanda orgánica desde el día uno y cerrando leads automáticamente.";
  } else if (hasIA && hasInvest && !hasSocial) {
    title = "Venture Building & Producto IA";
    summary =
      "Co-construimos el software núcleo con Inteligencia Artificial mientras alineamos tesis de inversión y métricas clave para levantar capital.";
  } else if (hasInvest && hasSocial && !hasIA) {
    title = "Capital + Aceleración de Distribución Digital";
    summary =
      "Potenciamos proyectos financiados convirtiendo la atención orgánica en una ventaja competitiva difícil de replicar.";
  }

  const deliverables = [];
  if (hasIA) {
    deliverables.push(
      stage === "scale"
        ? "Integración de agentes IA y RAG privado sobre tu ERP, CRM y bases de datos."
        : "MVP funcional con agentes autónomos de atención, calificación y flujos automatizados."
    );
  }
  if (hasInvest) {
    deliverables.push(
      horizon === "partner"
        ? "Evaluación para co-inversión directa o alianza Tech-for-Equity con comité dedicado."
        : "Auditoría de unit economics, modelo financiero y preparación estratégica de pitch/data room."
    );
  }
  if (hasSocial) {
    deliverables.push(
      stage === "creator"
        ? "Sistema de 24+ piezas mensuales (Reels/TikTok/Shorts), clones/guiones IA y embudo por DM."
        : "Motor editorial B2B/B2C en video vertical y LinkedIn conectado a agenda comercial automática."
    );
  }

  let prefillPillar = "Ecosistema Completo";
  if (count === 1) {
    if (hasIA) prefillPillar = "Desarrollo con IA";
    if (hasInvest) prefillPillar = "Inversiones y Alianzas";
    if (hasSocial) prefillPillar = "Contenido y Redes Sociales";
  }

  return {
    title,
    summary,
    deliverables,
    timeline: HORIZON_CONFIG[horizon].label,
    mode: hasInvest && count > 1 ? "Híbrido: Fee + Participación / Hitos" : HORIZON_CONFIG[horizon].mode,
    prefillPillar
  };
}

function initConfigurator() {
  const serviceButtons = Array.from(document.querySelectorAll("#service-chips .chip"));
  const stageButtons = Array.from(document.querySelectorAll("#stage-selector .segment"));
  const horizonButtons = Array.from(document.querySelectorAll("#horizon-selector .segment"));
  const applyBtn = document.getElementById("apply-blueprint");

  const bpTitle = document.getElementById("bp-title");
  const bpSummary = document.getElementById("bp-summary");
  const bpDeliverables = document.getElementById("bp-deliverables");
  const bpTimeline = document.getElementById("bp-timeline");
  const bpMode = document.getElementById("bp-mode");

  if (!serviceButtons.length || !bpTitle) return;

  const state = {
    services: new Set(["ia", "social"]),
    stage: "startup",
    horizon: "sprint"
  };

  let latestBlueprint = buildBlueprint(state);

  const renderBlueprint = () => {
    latestBlueprint = buildBlueprint(state);
    bpTitle.textContent = latestBlueprint.title;
    bpSummary.textContent = latestBlueprint.summary;
    bpTimeline.textContent = latestBlueprint.timeline;
    bpMode.textContent = latestBlueprint.mode;

    bpDeliverables.replaceChildren(
      ...latestBlueprint.deliverables.map((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      })
    );
  };

  serviceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.service;
      if (state.services.has(key)) {
        if (state.services.size === 1) return; // Mantener al menos 1 área activa
        state.services.delete(key);
        btn.classList.remove("is-selected");
      } else {
        state.services.add(key);
        btn.classList.add("is-selected");
      }
      renderBlueprint();
    });
  });

  const bindSegmentedGroup = (buttons, stateKey, dataAttr) => {
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((item) => {
          const selected = item === btn;
          item.classList.toggle("is-selected", selected);
          item.setAttribute("aria-checked", String(selected));
        });
        state[stateKey] = btn.dataset[dataAttr];
        renderBlueprint();
      });
    });
  };

  bindSegmentedGroup(stageButtons, "stage", "stage");
  bindSegmentedGroup(horizonButtons, "horizon", "horizon");

  applyBtn?.addEventListener("click", () => {
    prefillContactForm(
      latestBlueprint.prefillPillar,
      `Plan configurado: ${latestBlueprint.title} (${STAGE_LABELS[state.stage]} · ${HORIZON_CONFIG[state.horizon].label}).\nEntregables prioritarios:\n- ${latestBlueprint.deliverables.join("\n- ")}`
    );
  });

  renderBlueprint();
}

function prefillContactForm(pillarValue, messageText) {
  const pillarSelect = document.getElementById("pillar");
  const messageInput = document.getElementById("message");
  const contactSection = document.getElementById("contacto");

  if (pillarSelect && pillarValue) {
    pillarSelect.value = pillarValue;
  }
  if (messageInput && messageText) {
    messageInput.value = messageText;
    messageInput.closest(".field")?.classList.remove("has-error");
    const err = messageInput.closest(".field")?.querySelector(".field-error");
    if (err) err.textContent = "";
  }
  contactSection?.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => document.getElementById("name")?.focus({ preventScroll: true }), 450);
}

function initCasesAndModal() {
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const caseCards = Array.from(document.querySelectorAll(".case-card"));
  const dialog = document.getElementById("case-dialog");
  const closeBtn = document.getElementById("dialog-close");
  const dialogCta = document.getElementById("dialog-cta");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      caseCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.hidden = !matches;
      });
    });
  });

  if (!dialog) return;

  const badgeEl = document.getElementById("dialog-badge");
  const titleEl = document.getElementById("dialog-title");
  const subtitleEl = document.getElementById("dialog-subtitle");
  const metricsEl = document.getElementById("dialog-metrics");
  const challengeEl = document.getElementById("dialog-challenge");
  const solutionEl = document.getElementById("dialog-solution");

  let activeCaseTitle = "";

  document.querySelectorAll("[data-open-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = CASE_STUDIES[btn.dataset.openCase];
      if (!data) return;

      activeCaseTitle = data.title;
      badgeEl.className = `case-badge ${data.badgeClass}`;
      badgeEl.textContent = data.category;
      titleEl.textContent = data.title;
      subtitleEl.textContent = data.subtitle;
      challengeEl.textContent = data.challenge;
      solutionEl.textContent = data.solution;

      metricsEl.replaceChildren(
        ...data.metrics.map((metric) => {
          const box = document.createElement("div");
          box.className = "dialog-metric-box";
          const strong = document.createElement("strong");
          strong.textContent = metric.value;
          const span = document.createElement("span");
          span.textContent = metric.label;
          box.append(strong, span);
          return box;
        })
      );

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    });
  });

  const closeDialog = () => {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  };

  closeBtn?.addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });

  dialogCta?.addEventListener("click", (event) => {
    event.preventDefault();
    closeDialog();
    prefillContactForm(
      "Ecosistema Completo",
      `Me interesa implementar una solución similar al caso "${activeCaseTitle}".`
    );
  });
}

function initPillarPrefills() {
  document.querySelectorAll("[data-prefill]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const targetPillar = link.dataset.prefill;
      prefillContactForm(targetPillar, "");
    });
  });
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  if (!form || !feedback) return;

  const validateField = (input) => {
    const wrapper = input.closest(".field");
    const errEl = wrapper?.querySelector(".field-error");
    if (!wrapper || !errEl) return true;

    let errorMessage = "";
    if (input.validity.valueMissing) {
      errorMessage = "Este campo es obligatorio.";
    } else if (input.validity.typeMismatch && input.type === "email") {
      errorMessage = "Ingresa un correo electrónico válido.";
    } else if (input.validity.tooShort) {
      errorMessage = `Describe un poco más tu proyecto (mínimo ${input.minLength} caracteres).`;
    }

    wrapper.classList.toggle("has-error", Boolean(errorMessage));
    errEl.textContent = errorMessage;
    return !errorMessage;
  };

  form.querySelectorAll("input, textarea").forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.closest(".field")?.classList.contains("has-error")) {
        validateField(input);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = Array.from(form.querySelectorAll("input[required], textarea[required]"));
    const allValid = fields.map(validateField).every(Boolean);

    if (!allValid) {
      const firstInvalid = form.querySelector(".has-error input, .has-error textarea");
      firstInvalid?.focus();
      return;
    }

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const pillar = String(formData.get("pillar") || "");

    feedback.hidden = false;
    feedback.textContent = `¡Gracias, ${name}! Tu solicitud para "${pillar}" fue registrada. Nuestro equipo de GUXU Sphere te contactará en menos de 24 horas hábiles.`;
    form.reset();
  });
}

function initScrollReveal() {
  const nodes = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!nodes.length) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  nodes.forEach((node) => observer.observe(node));
}

function initNeuralCanvas() {
  const canvas = document.getElementById("neural-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let animationId = 0;
  const particles = [];
  const PARTICLE_COUNT = 34;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const seedParticles = () => {
    particles.length = 0;
    const palette = ["rgba(34,211,238,", "rgba(234,179,8,", "rgba(251,113,133,"];
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.8,
        color: palette[i % palette.length]
      });
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `${p.color}0.55)`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 145) {
          const alpha = (1 - dist / 145) * 0.14;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(161, 171, 191, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    animationId = requestAnimationFrame(draw);
  };

  resize();
  seedParticles();
  draw();

  window.addEventListener("resize", () => {
    resize();
    seedParticles();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(animationId);
    } else {
      animationId = requestAnimationFrame(draw);
    }
  });
}

function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

initMobileMenu();
initConsoleTabs();
initConfigurator();
initCasesAndModal();
initPillarPrefills();
initContactForm();
initScrollReveal();
initNeuralCanvas();
initFooterYear();
