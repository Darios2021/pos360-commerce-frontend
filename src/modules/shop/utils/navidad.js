// src/modules/shop/utils/navidad.js
// Modo navidad de la tienda: decide si la decoración se muestra.
//
// - Se enciende sola del 1 de diciembre al 6 de enero (hora local del navegador).
// - Para probar fuera de fecha: ?navidad=1 la fuerza y ?navidad=0 la apaga.
//   Queda guardado en la pestaña (sessionStorage) hasta cerrarla.
// - Nunca en el prerender (puppeteer marca navigator.webdriver): si no, la
//   decoración quedaría horneada en el HTML estático.

const CLAVE = "shop_navidad";

function enFecha(ahora) {
  const mes = ahora.getMonth(); // 0 = enero, 11 = diciembre
  const dia = ahora.getDate();
  return mes === 11 || (mes === 0 && dia <= 6);
}

export function navidadActiva(ahora = new Date()) {
  if (typeof window === "undefined") return false;
  if (window.navigator?.webdriver) return false;

  try {
    const q = new URLSearchParams(window.location.search).get("navidad");
    if (q === "1" || q === "0") window.sessionStorage.setItem(CLAVE, q);
    const forzado = window.sessionStorage.getItem(CLAVE);
    if (forzado === "1") return true;
    if (forzado === "0") return false;
  } catch {
    // sessionStorage bloqueado: se decide por fecha
  }

  return enFecha(ahora);
}
