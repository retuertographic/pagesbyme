// PagesByMe · diagnóstico gratis: marca lo que tiene tu negocio y te dice qué le falta
(() => {
  const $ = (s) => document.querySelector(s);
  const SIN_MOVIMIENTO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PESOS = { web: 25, reservas: 20, horario: 15, carta: 15, fotos: 15, resenas: 10 };
  const CONSEJOS = {
    web: "Una web propia donde tus clientes vean todo en un sitio.",
    reservas: "Reservas o citas online que te lleguen solas.",
    horario: "Horario actualizado, con aviso de abierto o cerrado.",
    carta: "Carta o servicios fáciles de ver desde el móvil.",
    fotos: "Fotos recientes que den ganas de ir.",
    resenas: "Responder a las reseñas: genera confianza.",
  };
  const diag = $("#diag-form"), dial = $("#dial-valor"), CIRC = 326.7;
  let estado = {}, puntos = 0, numActual = 0;

  function animarNumero(el, destino) {
    if (SIN_MOVIMIENTO) { el.textContent = numActual = destino; return; }
    const desde = numActual, t0 = performance.now();
    const f = (t) => {
      const p = Math.min(1, (t - t0) / 700);
      numActual = Math.round(desde + (destino - desde) * (1 - Math.pow(1 - p, 3)));
      el.textContent = numActual;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  function evaluar() {
    estado = Object.fromEntries(Object.keys(PESOS).map((k) => [k, diag.elements[k].checked]));
    puntos = Object.entries(estado).reduce((s, [k, v]) => s + (v ? PESOS[k] : 0), 0);
    dial.style.strokeDashoffset = CIRC * (1 - puntos / 100);
    dial.style.stroke = puntos < 40 ? "#ff5c5c" : puntos < 75 ? "#f0b429" : "#d4ff3a";
    animarNumero($("#diag-num"), puntos);
    $("#diag-veredicto").textContent =
      puntos === 100 ? "¡Enhorabuena! Tu negocio está muy bien en internet." :
      puntos >= 75 ? "Vas bien. Te faltan pocos detalles." :
      puntos >= 40 ? "Tienes una base, pero puede que estés perdiendo clientes." :
      "A tus clientes les cuesta encontrarte y reservar.";
    const faltan = Object.keys(PESOS).filter((k) => !estado[k]);
    const wa = $("#diag-wa");   // Relanzamiento RGD: el resultado, directo por WhatsApp
    if (wa) {
      const texto = `Hola PagesByMe, he hecho el diagnóstico de mi negocio: ${puntos}/100.` +
        (faltan.length ? ` Me interesa mejorar: ${faltan.map((k) => CONSEJOS[k].replace(/\.$/, "").toLowerCase()).join("; ")}.` : " ¿Qué más me recomendáis?");
      wa.href = `https://wa.me/${wa.dataset.wa}?text=${encodeURIComponent(texto)}`;
    }
    $("#diag-consejos").innerHTML = faltan.slice(0, 3).map((k) => `<li>${CONSEJOS[k]}</li>`).join("");
  }
  diag.addEventListener("change", evaluar);
  evaluar();

  // «Quiero mejorar esto»: lleva el resultado al formulario de la portada
  $("#diag-cta").addEventListener("click", () => {
    const faltan = Object.keys(PESOS).filter((k) => !estado[k]).map((k) => CONSEJOS[k].replace(/\.$/, "").toLowerCase());
    try {
      sessionStorage.setItem("pbm_mensaje", `Diagnóstico: ${puntos}/100.${faltan.length ? ` Me interesa mejorar: ${faltan.join("; ")}.` : ""}`);
      sessionStorage.setItem("pbm_diag", JSON.stringify(estado));
    } catch { /* sin almacenamiento: llega al formulario vacío */ }
  });
})();
