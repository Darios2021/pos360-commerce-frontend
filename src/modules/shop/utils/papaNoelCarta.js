// src/modules/shop/utils/papaNoelCarta.js
// Papá Noel que habla: lo que anota el agente (herramientas de cliente) y la carta.
// Todo vive en el navegador: no se manda a ningún servidor.

export const MAX_PEDIDOS = 12;
const MAX_REGALO = 80;
const MAX_NOMBRE = 30;

// Texto plano, una línea, sin caracteres de control ni marcas HTML.
export function limpiarTexto(v, max) {
  return String(v ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001f\u007f<>{}[\]\\`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[-*•.,;:\s]+/, "")
    .slice(0, max)
    .trim();
}

function clave(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^(un|una|unos|unas|el|la|los|las)\s+/, "")
    .replace(/[^a-z0-9ñ ]/g, "")
    .trim();
}

function capitalizar(s) {
  return s ? s.charAt(0).toLocaleUpperCase("es") + s.slice(1) : s;
}

// Nombre de pila: hasta dos palabras (María José), sin apellido largo.
export function limpiarNombre(v) {
  const t = limpiarTexto(v, MAX_NOMBRE).replace(/[0-9@#$%^&*=+_|/]/g, "").trim();
  return t
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => capitalizar(p.toLocaleLowerCase("es")))
    .join(" ");
}

// Crea las herramientas de cliente que llama el agente. `estado` es un objeto
// reactivo { nombre: "", pedidos: [] }. Las mismas funciones usa la simulación.
export function crearHerramientas(estado) {
  return {
    anotar_pedido(params) {
      const regalo = capitalizar(limpiarTexto(params?.regalo, MAX_REGALO));
      if (!regalo) return "No entendí el regalo, preguntale de nuevo.";
      const k = clave(regalo);
      if (estado.pedidos.some((p) => clave(p) === k)) return "Ese regalo ya estaba anotado.";
      if (estado.pedidos.length >= MAX_PEDIDOS) return "La carta ya está llena, no anotes más regalos.";
      estado.pedidos.push(regalo);
      return "Anotado en la carta.";
    },
    anotar_nombre(params) {
      const nombre = limpiarNombre(params?.nombre);
      if (!nombre) return "No entendí el nombre.";
      estado.nombre = nombre;
      return "Nombre anotado.";
    },
  };
}

export function fechaCarta(d = new Date()) {
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `San Juan, ${d.getDate()} de ${meses[d.getMonth()]} de ${d.getFullYear()}`;
}

// ---------- PDF ----------
function imagenPng(src, ancho, alto) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = ancho;
        c.height = alto;
        c.getContext("2d").drawImage(img, 0, 0, ancho, alto);
        resolve(c.toDataURL("image/png"));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Imagen recortada en círculo sobre fondo crema, para el medallón de Papá Noel.
function imagenRedonda(src, lado) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = c.height = lado;
        const g = c.getContext("2d");
        g.beginPath(); g.arc(lado / 2, lado / 2, lado / 2, 0, Math.PI * 2); g.clip();
        const fondo = g.createRadialGradient(lado / 2, lado * 0.4, lado * 0.1, lado / 2, lado / 2, lado / 2);
        fondo.addColorStop(0, "#fffaf0"); fondo.addColorStop(1, "#f6e3c0");
        g.fillStyle = fondo; g.fillRect(0, 0, lado, lado);
        const k = Math.max(lado / img.width, lado / img.height);
        g.drawImage(img, (lado - img.width * k) / 2, 0, img.width * k, img.height * k);
        resolve(c.toDataURL("image/png"));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function estrella(doc, cx, cy, r, color) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  const rel = pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]);
  doc.setFillColor(...color);
  doc.lines(rel, pts[0][0], pts[0][1], [1, 1], "F", true);
}

// Arma la carta en PDF (A4), con el mismo diseño que se ve en la videollamada: roja, letras blancas grandes,
// borde dorado, medallón de Papá Noel arriba y sello "Polo Norte".
// imagenes: { medallon } (o { noel }) url de la imagen de Papá Noel.
export async function crearPdfCarta({ nombre, pedidos }, imagenes = {}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const H = 297;
  const BORDO = [138, 10, 19];
  const ROJO = [181, 18, 28];
  const DORADO = [242, 196, 90];
  const ORO_OSCURO = [168, 120, 26];
  const BLANCO = [255, 255, 255];
  const CREMA = [255, 227, 161];
  const transparencia = (o) => doc.setGState(new doc.GState({ opacity: o }));

  // Fondo y hoja roja con borde dorado
  doc.setFillColor(...BORDO);
  doc.rect(0, 0, W, H, "F");
  doc.setFillColor(...ROJO);
  doc.setDrawColor(...DORADO);
  doc.setLineWidth(3);
  doc.roundedRect(10, 34, W - 20, H - 46, 9, 9, "FD");
  doc.setDrawColor(...BLANCO);
  doc.setLineWidth(0.6);
  doc.roundedRect(15, 39, W - 30, H - 56, 6, 6, "S");

  // Nieve
  transparencia(0.35);
  doc.setFillColor(...BLANCO);
  const copos = [[26, 52], [48, 70], [170, 58], [186, 84], [22, 130], [190, 140], [30, 210], [182, 222], [60, 262], [150, 268], [104, 250], [120, 48]];
  copos.forEach(([x, y], i) => doc.circle(x, y, 0.8 + (i % 3) * 0.5, "F"));
  transparencia(1);

  // Medallón de Papá Noel
  const cx = W / 2;
  const cy = 34;
  doc.setFillColor(...BLANCO);
  doc.circle(cx, cy, 27, "F");
  doc.setFillColor(...DORADO);
  doc.circle(cx, cy, 25.5, "F");
  const foto = await (imagenes.medallon || imagenes.noel ? imagenRedonda(imagenes.medallon || imagenes.noel, 420) : null);
  if (foto) doc.addImage(foto, "PNG", cx - 23, cy - 23, 46, 46);
  else { doc.setFillColor(255, 248, 236); doc.circle(cx, cy, 23, "F"); }

  // Título
  doc.setTextColor(...BLANCO);
  doc.setFont("times", "bolditalic");
  doc.setFontSize(40);
  doc.text("Querido Papá Noel", cx, 80, { align: "center" });
  estrella(doc, 26, 77, 4, DORADO);
  estrella(doc, W - 26, 77, 4, DORADO);

  // Intro
  doc.setFont("times", "bold");
  doc.setFontSize(19);
  const intro = nombre ? `Me llamo ${nombre} y esta Navidad me gustaría pedirte:` : "Esta Navidad me gustaría pedirte:";
  doc.text(doc.splitTextToSize(intro, W - 56), cx, 96, { align: "center" });

  // Regalos, cada uno en su recuadro
  let y = 112;
  const lista = pedidos.length ? pedidos : ["(Todavía no anotamos regalos)"];
  doc.setFontSize(24);
  for (const p of lista) {
    const lineas = doc.splitTextToSize(p, W - 80);
    const alto = 8 + 9 * lineas.length;
    transparencia(0.16);
    doc.setFillColor(...BLANCO);
    doc.roundedRect(26, y, W - 52, alto, 4, 4, "F");
    transparencia(1);
    estrella(doc, 36, y + alto / 2, 3.6, DORADO);
    doc.setTextColor(...BLANCO);
    doc.text(lineas, 45, y + 10.5);
    y += alto + 4;
    if (y > 214) break;
  }

  // Cierre y firma
  y = Math.max(y + 8, 176);
  doc.setFont("times", "normal");
  doc.setFontSize(16);
  doc.setTextColor(...BLANCO);
  doc.text("Gracias por escucharme.", cx, y, { align: "center" });
  doc.text("Un abrazo grande a vos, a los duendes y a los renos.", cx, y + 8, { align: "center" });
  doc.setFont("times", "bolditalic");
  doc.setFontSize(24);
  doc.setTextColor(...CREMA);
  doc.text(nombre ? `Con cariño, ${nombre}` : "Con cariño,", cx, y + 24, { align: "center" });

  // Sello dorado
  const sx = W - 42;
  const sy = H - 44;
  doc.setFillColor(...ORO_OSCURO);
  doc.circle(sx, sy, 17, "F");
  doc.setFillColor(...DORADO);
  doc.circle(sx, sy, 15, "F");
  doc.setDrawColor(...BORDO);
  doc.setLineWidth(0.5);
  doc.circle(sx, sy, 12.5, "S");
  doc.setTextColor(...BORDO);
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.text(["Polo", "Norte"], sx, sy - 1.5, { align: "center" });

  // Fecha
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...CREMA);
  doc.text(fechaCarta(), 26, H - 22);

  return doc;
}

export function nombreArchivoCarta(nombre) {
  const base = clave(nombre || "").replace(/\s+/g, "-") || "papa-noel";
  return `carta-${base}.pdf`;
}
