// PagesByMe · interacciones de la web
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const SIN_MOVIMIENTO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PUNTERO_FINO = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const raiz = document.documentElement;

  if (!SIN_MOVIMIENTO) raiz.classList.add("animado");

  // ---------- Reservas automáticas: ejemplo de bar o de peluquería ----------
  const auto = $("#reservas");
  $$(".auto-modo button").forEach((b) => b.addEventListener("click", () => {
    auto.dataset.modo = b.dataset.modo;
    $$(".auto-modo button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const app = $("#app-demo");   // la demo en vivo cambia con el botón
    if (app && app.src !== app.dataset[b.dataset.modo]) app.src = app.dataset[b.dataset.modo];
  }));

  $("#probar-activar")?.addEventListener("click", (e) => e.currentTarget.remove());

  // ---------- Móvil: barra con «Ver precios» y «Pide tu propuesta» ----------
  // Sale al pasar la portada y se esconde mientras se ve el formulario o el pie.
  const atajos = $("#barra-movil");
  if (atajos && "IntersectionObserver" in window) {
    const tapan = new Set(["inicio"]);
    const vigilar = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? tapan.add(e.target.id || "pie") : tapan.delete(e.target.id || "pie")));
      const ver = tapan.size === 0;
      atajos.classList.toggle("visible", ver);
      atajos.inert = !ver;
    });
    [$("#inicio"), $("#propuesta"), $("footer")].forEach((el) => el && vigilar.observe(el));
  }

  // ---------- Tarjeta de sellos de ejemplo: cada toque es una visita ----------
  const sellos = $$("#sellos-circ li"), botonSellos = $("#sellos-boton");
  let nSellos = sellos.filter((s) => s.classList.contains("on")).length;
  botonSellos?.addEventListener("click", () => {
    nSellos = nSellos >= sellos.length ? 0 : nSellos + 1;
    const completa = nSellos === sellos.length;
    sellos.forEach((s, i) => s.classList.toggle("on", i < nSellos));
    $("#sellos-tarjeta").classList.toggle("completa", completa);
    $("#sellos-estado").textContent = completa ? "¡Completa! Le das su corte y empieza otra" : `${nSellos} de ${sellos.length} · Premio: un corte gratis`;
    botonSellos.innerHTML = completa ? '<i class="ph ph-gift"></i> Dar el premio' : '<i class="ph ph-check"></i> Marcar «Ha llegado»';
  });

  // ---------- Titular letra a letra ----------
  let n = 0;
  $$("#hero-titulo .linea").forEach((linea) => {
    [...linea.childNodes].forEach((nodo) => {
      if (nodo.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      for (const ch of nodo.textContent) {
        const s = document.createElement("span");
        s.className = "letra";
        s.setAttribute("aria-hidden", "true");
        s.style.setProperty("--i", n++);
        s.textContent = ch === " " ? " " : ch;
        frag.appendChild(s);
      }
      nodo.replaceWith(frag);
    });
  });
  const arrancar = () => requestAnimationFrame(() => raiz.classList.add("listo"));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(arrancar);
  setTimeout(arrancar, 1200);

  // ---------- Manifiesto palabra a palabra ----------
  const manifiesto = $("[data-palabras]");
  const CLAVES = new Set(["Google.", "reserva."]);
  manifiesto.innerHTML = manifiesto.textContent.trim().split(/\s+/)
    .map((p) => `<span class="palabra${CLAVES.has(p) ? " clave" : ""}">${p}</span>`).join(" ");
  const palabras = $$(".palabra", manifiesto);
  if (SIN_MOVIMIENTO) palabras.forEach((p) => p.classList.add("luz"));

  // ---------- Trabajos: scroll horizontal ----------
  const trabajos = $("#trabajos"), lista = $("#lista-casos"), barraTrabajos = $("#trabajos-progreso");
  let recorrido = 0;
  const horizontal = () => innerWidth > 900 && !SIN_MOVIMIENTO;
  function medirTrabajos() {
    if (!horizontal()) { trabajos.style.height = ""; recorrido = 0; lista.style.transform = ""; return; }
    recorrido = Math.max(0, lista.scrollWidth - innerWidth);
    trabajos.style.height = `${innerHeight + recorrido}px`;
  }

  // ---------- Bucle de scroll ----------
  const barra = $("#progreso"), nav = $("#nav"), moviles = $("#hero-moviles");
  const cinta = $("#cinta");
  const pasos = $$(".paso"), rellenoPasos = $("#pasos-relleno"), listaPasos = $("#pasos");
  let ultimoY = scrollY, desplCinta = 0, velocidad = 0, pendiente = false;

  function pintar() {
    pendiente = false;
    const y = scrollY, alto = innerHeight;
    const max = document.documentElement.scrollHeight - alto;
    barra.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle("con-fondo", y > 20);

    // Móviles de la portada: se abren en abanico al bajar
    moviles.style.setProperty("--abrir", (0.55 + Math.min(1, y / (alto * 0.6)) * 0.45).toFixed(3));

    // Manifiesto
    if (!SIN_MOVIMIENTO) {
      const limite = alto * 0.72;
      palabras.forEach((p) => p.classList.toggle("luz", p.getBoundingClientRect().top < limite));
    }

    // Trabajos
    if (recorrido > 0) {
      const r = trabajos.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / recorrido));
      lista.style.transform = `translate3d(${-p * recorrido}px, 0, 0)`;
      barraTrabajos.style.transform = `scaleX(${p})`;
    }

    // Proceso
    const rp = listaPasos.getBoundingClientRect();
    const pp = Math.min(1, Math.max(0, (alto * 0.6 - rp.top) / rp.height));
    rellenoPasos.style.transform = `scaleY(${pp})`;
    pasos.forEach((paso) => paso.classList.toggle("activo", paso.getBoundingClientRect().top < alto * 0.65));

    velocidad += (y - ultimoY) * 0.15;
    ultimoY = y;
  }
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", () => { medirTrabajos(); pedir(); });
  addEventListener("load", () => { medirTrabajos(); pedir(); });
  medirTrabajos(); pintar();

  // Cinta: se mueve sola y acelera con el scroll
  if (!SIN_MOVIMIENTO) {
    cinta.innerHTML += cinta.innerHTML;
    const paso = () => {
      velocidad *= 0.92;
      desplCinta -= 0.6 + Math.abs(velocidad) * 0.35;
      const mitad = cinta.scrollWidth / 2;
      if (-desplCinta >= mitad) desplCinta += mitad;
      cinta.style.transform = `translate3d(${desplCinta}px, 0, 0)`;
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  // Móviles de la portada: siguen al ratón
  if (PUNTERO_FINO && !SIN_MOVIMIENTO) {
    const hero = $("#inicio");
    hero.addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      moviles.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    });
    hero.addEventListener("pointerleave", () => (moviles.style.transform = ""));
    moviles.style.transition = "transform .8s cubic-bezier(.22,1,.36,1)";
    moviles.style.transformStyle = "preserve-3d";

    // Botones "imán"
    $$(".iman").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }

  // ---------- Apariciones y contadores ----------
  const formato = (v, dec) => v.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  function contar(el) {
    const final = Number(el.dataset.contar), dec = Number(el.dataset.decimales || 0);
    if (SIN_MOVIMIENTO) { el.textContent = formato(final, dec); return; }
    const t0 = performance.now();
    const f = (t) => {
      const p = Math.min(1, (t - t0) / 1600);
      el.textContent = formato(final * (1 - Math.pow(1 - p, 4)), dec);
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entradas) => entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("visto");
      if (en.target.dataset.contar) contar(en.target);
      io.unobserve(en.target);
    }), { threshold: 0.2 });
    $$(".revelar, [data-contar]").forEach((el) => io.observe(el));
  } else {
    $$(".revelar").forEach((el) => el.classList.add("visto"));
    $$("[data-contar]").forEach(contar);
  }

  // ---------- Widget "abierto ahora" (hora real) ----------
  const widget = $("#widget-abierto");
  function reloj() {
    const d = new Date(), min = d.getHours() * 60 + d.getMinutes();
    const abre = 9 * 60, cierra = 21 * 60, abierto = min >= abre && min < cierra;
    $("#wa-hora").textContent = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    widget.classList.toggle("cerrado", !abierto);
    $(".wa-estado span", widget).textContent = abierto ? "Abierto ahora" : `Cerrado · abre a las 09:00`;
    $("#wa-relleno").style.width = `${Math.min(100, Math.max(0, ((min - abre) / (cierra - abre)) * 100))}%`;
  }
  reloj(); setInterval(reloj, 30000);

  // ---------- Mini chat de reservas ----------
  const chat = $("#mini-chat");
  const GUION = [
    ["bot", "¡Hola! ¿Qué día quieres reservar?"],
    ["yo", "El viernes a las 21:00"],
    ["bot", "Perfecto. ¿Cuántas personas?"],
    ["yo", "Somos 4"],
    ["wa", "Enviar reserva por WhatsApp"],
  ];
  let chatActivo = false;
  async function reproducirChat() {
    const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
    while (chatActivo) {
      chat.innerHTML = "";
      for (const [quien, texto] of GUION) {
        if (!chatActivo) return;
        const b = document.createElement("p");
        b.className = `burbuja burbuja-${quien}`;
        b.textContent = texto;
        if (quien === "wa") b.insertAdjacentHTML("afterbegin", '<i class="ph ph-whatsapp-logo"></i>');
        chat.appendChild(b);
        await pausa(quien === "wa" ? 2600 : 1100);
      }
    }
  }
  if (SIN_MOVIMIENTO) {
    chat.innerHTML = GUION.map(([q, t]) => `<p class="burbuja burbuja-${q}">${t}</p>`).join("");
  } else if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !chatActivo) { chatActivo = true; reproducirChat(); }
      else if (!en.isIntersecting) chatActivo = false;
    }, { threshold: 0.3 }).observe(chat);
  }

  // ---------- Formulario ----------
  const form = $("#formulario"), errorEl = $("#form-error"), enviar = $("#form-enviar");
  const mensaje = $("#f-mensaje");
  let origen = "formulario", estadoDiag = null;
  // Si viene del diagnóstico o de una página de sector, el mensaje ya llega escrito (comun.js / diagnostico.js)
  try {
    const m = sessionStorage.getItem("pbm_mensaje"), d = sessionStorage.getItem("pbm_diag");
    if (m) mensaje.value = m;
    if (d) { estadoDiag = JSON.parse(d); origen = "diagnostico"; }
    sessionStorage.removeItem("pbm_mensaje"); sessionStorage.removeItem("pbm_diag");
  } catch { /* sin almacenamiento: el formulario sale vacío */ }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-plan]");
    if (b) mensaje.value = `Me interesa el plan ${b.dataset.plan}.`;
  });

  // Relanzamiento RGD: la propuesta se envía por WhatsApp con el mensaje ya redactado (o por email).
  const WHATSAPP = "34922971723", EMAIL = "contacto@pagesbyme.es";
  const DIAG = { web: "web propia", reservas: "reservas online", horario: "horario al día", carta: "carta o servicios en el móvil", fotos: "fotos recientes", resenas: "respuesta a reseñas" };
  function validar() {
    errorEl.textContent = "";
    $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
    const d = Object.fromEntries(new FormData(form));
    const fallo = (msg, campo) => { errorEl.textContent = msg; if (campo) { const c = form.elements[campo]; c.setAttribute("aria-invalid", "true"); c.focus(); } return null; };
    if (d.web) return null; // trampa para robots
    if ((d.nombre || "").trim().length < 2) return fallo("Escribe tu nombre.", "nombre");
    if ((d.negocio || "").trim().length < 2) return fallo("Escribe el nombre de tu negocio.", "negocio");
    if (!d.telefono && !d.email) return fallo("Déjanos un teléfono o un correo para contactarte.", "telefono");
    if (d.email && !form.elements.email.checkValidity()) return fallo("Revisa el correo.", "email");
    if (!form.elements.consentimiento.checked) return fallo("Necesitamos que aceptes la política de privacidad.", "consentimiento");
    return d;
  }
  function redactar(d) {
    const l = [`Hola PagesByMe, soy ${d.nombre.trim()} y quiero pedir mi propuesta.`, "", `Negocio: ${d.negocio.trim()}`];
    if (d.telefono) l.push(`Teléfono: ${d.telefono.trim()}`);
    if (d.email) l.push(`Correo: ${d.email.trim()}`);
    if (d.maps_url) l.push(`Google Maps: ${d.maps_url.trim()}`);
    if (d.mensaje && d.mensaje.trim()) l.push("", d.mensaje.trim());
    if (estadoDiag) {
      const tiene = Object.keys(DIAG).filter((k) => estadoDiag[k]).map((k) => DIAG[k]);
      l.push("", `Diagnóstico: ${tiene.length ? "ya tengo " + tiene.join(", ") : "aún no tengo nada de la lista"}.`);
    }
    return l.join("\n");
  }
  function hecho(url, porWhatsapp) {
    form.hidden = true;
    const ok = $("#enviado"), reabrir = $("#enviado-reabrir");
    $("h3", ok).textContent = porWhatsapp ? "¡Casi está!" : "¡Listo!";
    $("#enviado-texto").textContent = porWhatsapp
      ? "Te hemos abierto WhatsApp con tu mensaje ya escrito: solo tienes que darle a enviar. Te contestamos con tu propuesta."
      : "Te hemos abierto tu correo con el mensaje ya escrito: solo tienes que enviarlo. Te contestamos con tu propuesta.";
    if (porWhatsapp && reabrir) { reabrir.href = url; reabrir.hidden = false; }
    ok.hidden = false;
    ok.scrollIntoView({ behavior: SIN_MOVIMIENTO ? "auto" : "smooth", block: "center" });
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = validar();
    if (!d) return;
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(redactar(d))}`;
    const v = window.open(url, "_blank");
    if (v) v.opener = null; else location.href = url;
    hecho(url, true);
  });
  $("#form-email")?.addEventListener("click", () => {
    const d = validar();
    if (!d) return;
    const url = `mailto:${EMAIL}?subject=${encodeURIComponent(`Propuesta para ${d.negocio.trim()}`)}&body=${encodeURIComponent(redactar(d))}`;
    location.href = url;
    hecho(url, false);
  });
})();
