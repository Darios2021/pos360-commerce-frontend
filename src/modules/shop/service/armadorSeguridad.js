// src/modules/shop/service/armadorSeguridad.js
//
// Reglas del armador de /shop/seguridad. Todo se deduce del NOMBRE del producto
// (el catalogo no tiene campos de tecnologia, canales ni ubicacion). Cuando el
// nombre no alcanza para decidir, la funcion devuelve null y la pantalla no
// restringe nada: es preferible no avisar a avisar mal.
//
// Probado contra los 233 productos de SEGURIDAD ELECTRONICA del 2026-12-11.

export function normal(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
}

/** "analogica" | "ip" | "wifi" | null para camaras y grabadores. */
export function tecnologia(nombre) {
  const n = normal(nombre);
  if (/\bDVR\b/.test(n)) return "analogica";
  if (/\bNVR\b/.test(n)) return /WIFI|INALAMBRICO/.test(n) ? "wifi" : "ip";
  if (/WIFI|WI-FI|EZVIZ|TAPO|IMOU|\bTIME\b|MINION|\bC6\b|FOCO|\b4G\b/.test(n)) return "wifi";
  if (/\bIP\b|POE|PTZ|ACUSENSE|DAHUA|\bDE RED\b/.test(n)) return "ip";
  if (/TURBO|HIBRIDA|ANALOGICA|EXIR|COLOR ?VU|\bHD\b|FULL ?HD|1080P/.test(n)) return "analogica";
  return null;
}

export const TECNOLOGIAS = {
  analogica: "Analógica",
  ip: "IP",
  wifi: "WiFi",
};

/** Canales de un grabador: { total, ip } o null. "DVR 8 CANALES + 2 IP" => { total: 8, ip: 2 }. */
export function canales(nombre) {
  const n = normal(nombre);
  const m = n.match(/(\d+)\s*(CH|CANALES)\b/);
  if (!m) return null;
  const ip = n.match(/\+\s*(\d+)\s*(CANALES\s*)?IP\b/);
  return { total: Number(m[1]), ip: ip ? Number(ip[1]) : 0 };
}

/** El grabador ya trae disco ("1 DISCO 4TB"). "1 DISCO HASTA 10TB" es capacidad, no disco. */
export function traeDisco(nombre) {
  return /\b\d+\s*DISCO\s*\d+\s*TB\b/.test(normal(nombre));
}

/** Se vende por metro: la cantidad se escribe, no se suma de a uno. */
export function porMetro(nombre) {
  return /POR METRO|METRO LINEAL|\bML\b/.test(normal(nombre));
}

/** "interior" | "exterior" | null, solo si el nombre lo dice. */
export function ubicacion(nombre) {
  const n = normal(nombre);
  if (/INTERIOR/.test(n)) return "interior";
  if (/EXTERIOR|\bIP6[5-7]\b/.test(n)) return "exterior";
  return null;
}

/** Resolucion en megapixeles, o null. */
export function megapixeles(nombre) {
  const m = normal(nombre).match(/(\d+)\s*(MP|MPX|MEGAPIXEL)/);
  return m ? Number(m[1]) : null;
}

/**
 * ¿El grabador acepta esta camara? true / false, o null si no se sabe.
 * - DVR: camaras analogicas; las IP o WiFi solo si tiene canales IP extra.
 * - NVR: camaras IP y WiFi, nunca analogicas.
 */
export function acepta(grabador, camara) {
  const tg = tecnologia(grabador?.name);
  const tc = tecnologia(camara?.name);
  if (!tg || !tc) return null;
  if (tg === "analogica") {
    if (tc === "analogica") return true;
    return (canales(grabador.name)?.ip || 0) > 0;
  }
  return tc !== "analogica";
}

/**
 * Avisos sobre lo elegido en Camaras: piezas que no se entienden entre si,
 * camaras de mas para los canales, disco repetido.
 * `camaras` = [{ p, q }], `grabador` = producto o null, `disco` = producto o null.
 */
export function avisosCamaras({ camaras, grabador, disco }) {
  const avisos = [];
  const cuenta = { analogica: 0, ip: 0, wifi: 0 };
  for (const { p, q } of camaras) {
    const t = tecnologia(p.name);
    if (t) cuenta[t] += q;
  }

  if (!grabador) {
    if (cuenta.analogica) avisos.push("Las cámaras analógicas necesitan un DVR para grabar.");
    if (cuenta.ip) avisos.push("Las cámaras IP necesitan un NVR para grabar.");
    if (disco) avisos.push("El disco va dentro del grabador: elegí un grabador.");
    return avisos;
  }

  const malas = camaras.filter(({ p }) => acepta(grabador, p) === false);
  if (malas.length) {
    const tg = tecnologia(grabador.name);
    avisos.push(
      tg === "analogica"
        ? "El DVR elegido no graba cámaras IP o WiFi. Cambiá el grabador por un NVR o elegí cámaras analógicas."
        : "El NVR elegido no graba cámaras analógicas. Cambiá el grabador por un DVR o elegí cámaras IP."
    );
  }

  const c = canales(grabador.name);
  if (c) {
    const tg = tecnologia(grabador.name);
    if (tg === "analogica") {
      if (cuenta.analogica > c.total) {
        avisos.push(`Elegiste ${cuenta.analogica} cámaras analógicas y el DVR tiene ${c.total} canales.`);
      }
      if (c.ip && cuenta.ip + cuenta.wifi > c.ip) {
        avisos.push(`El DVR acepta hasta ${c.ip} cámaras IP y elegiste ${cuenta.ip + cuenta.wifi}.`);
      }
    } else if (cuenta.ip + cuenta.wifi > c.total) {
      avisos.push(`Elegiste ${cuenta.ip + cuenta.wifi} cámaras y el NVR tiene ${c.total} canales.`);
    }
  }

  if (disco && traeDisco(grabador.name)) {
    avisos.push("El grabador elegido ya trae disco: el disco aparte es opcional.");
  }
  return avisos;
}
