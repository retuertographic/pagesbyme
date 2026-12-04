// PagesByMe · lo que comparten todas las páginas: el menú, el año del pie
// y los botones que llevan un mensaje ya escrito al formulario de la portada.
(() => {
  const menu = document.getElementById("menu");
  document.getElementById("nav-menu")?.addEventListener("click", () => menu.showModal());
  // Se cierra al elegir un enlace (si es de esta misma página, baja a esa sección) o con «Cerrar» / Esc
  menu?.addEventListener("click", (e) => { if (e.target.closest("a, [data-cerrar]")) menu.close(); });

  const anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mensaje]");
    if (b) try { sessionStorage.setItem("pbm_mensaje", b.dataset.mensaje); } catch { /* sin almacenamiento: no pasa nada */ }
  });
})();
