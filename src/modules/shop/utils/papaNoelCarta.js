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

// Arma la carta en PDF (A4). imagenes: { gorro, noel } urls de assets.
export async function crearPdfCarta({ nombre, pedidos }, imagenes = {}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const H = 297;
  const ROJO = [138, 15, 24];
  const ROJO_VIVO = [196, 30, 45];
  const DORADO = [201, 150, 42];
  const TINTA = [60, 36, 30];

  // Papel y bordes
  doc.setFillColor(255, 248, 236);
  doc.rect(0, 0, W, H, "F");
  doc.setDrawColor(...ROJO);
  doc.setLineWidth(2.2);
  doc.roundedRect(8, 8, W - 16, H - 16, 6, 6, "S");
  doc.setDrawColor(...DORADO);
  doc.setLineWidth(0.6);
  doc.roundedRect(12, 12, W - 24, H - 24, 4, 4, "S");

  // Nieve suave
  doc.setFillColor(222, 232, 242);
  const copos = [[30, 30], [52, 22], [160, 26], [182, 40], [24, 120], [188, 150], [28, 230], [184, 250], [70, 272], [140, 276]];
  copos.forEach(([x, y], i) => doc.circle(x, y, 1 + (i % 3) * 0.6, "F"));

  // Gorro y Papá Noel
  const [gorro, noel] = await Promise.all([
    imagenes.gorro ? imagenPng(imagenes.gorro, 240, 200) : null,
    imagenes.noel ? imagenPng(imagenes.noel, 248, 400) : null,
  ]);
  if (gorro) doc.addImage(gorro, "PNG", W / 2 - 15, 20, 30, 25);
  if (noel) doc.addImage(noel, "PNG", W - 64, H - 108, 48, 77);

  // Título
  doc.setTextColor(...ROJO);
  doc.setFont("times", "bolditalic");
  doc.setFontSize(30);
  doc.text("Querido Papá Noel:", W / 2, 60, { align: "center" });
  estrella(doc, 40, 57, 3.2, DORADO);
  estrella(doc, W - 40, 57, 3.2, DORADO);

  // Cuerpo
  doc.setTextColor(...TINTA);
  doc.setFont("times", "normal");
  doc.setFontSize(16);
  const intro = nombre
    ? `Me llamo ${nombre} y esta Navidad me gustaría pedirte:`
    : "Esta Navidad me gustaría pedirte:";
  doc.text(doc.splitTextToSize(intro, W - 60), 30, 80);

  let y = 96;
  doc.setFontSize(17);
  const lista = pedidos.length ? pedidos : ["(Todavía no anotamos regalos)"];
  for (const p of lista) {
    const lineas = doc.splitTextToSize(p, W - 100);
    estrella(doc, 34, y - 1.8, 2.6, ROJO_VIVO);
    doc.text(lineas, 41, y);
    y += 10 * lineas.length;
    if (y > 200) break;
  }

  y = Math.max(y + 8, 160);
  doc.setFontSize(16);
  doc.text("Gracias por escucharme. Te mando un abrazo grande", 30, y);
  doc.text("a vos, a los duendes y a los renos.", 30, y + 8);
  doc.setFont("times", "italic");
  doc.text(nombre ? `Con cariño, ${nombre}` : "Con cariño,", 30, y + 24);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(120, 100, 90);
  doc.text(fechaCarta(), 30, H - 30);

  return doc;
}

export function nombreArchivoCarta(nombre) {
  const base = clave(nombre || "").replace(/\s+/g, "-") || "papa-noel";
  return `carta-${base}.pdf`;
}
