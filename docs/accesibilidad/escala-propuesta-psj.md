# Escala propuesta desde el sitio de PSJ (pendiente de decisión)

Recibida el 2026-12-03 desde la sesión del agente `psj`. El usuario pidió tenerla a mano. **No está aplicada.**
Toma solo la escala y el comportamiento de textos, botones y tarjetas. No se copia contenido, marca, colores ni
código de la Policía. Donde dice "color principal" va el de San Juan Tecnología.

Hoy la tienda usa una escala más chica, la de la rama `accesibilidad`: mínimo 13 px, botones de 44 px y variables
`--a11y-*` en `shop.css`. Si se adopta esta propuesta, conviene hacerlo por partes. Primero botones, títulos de
sección y tarjetas. El catálogo y las grillas de productos quedan más compactos, porque en una tienda entran muchos
productos por pantalla.

## Criterio general
- Texto grande y legible, pocos elementos por bloque y controles grandes.
- Cada bloque lleva un título y una bajada de 1 o 2 oraciones (35 palabras como máximo). No va un rótulo en
  mayúsculas arriba del título que lo repita, y un mismo destino no se ofrece dos veces en la página.
- Contraste de 4,5:1 o más, sin grises claros. El texto va casi negro (#16202e) sobre blanco, o blanco sobre el
  color principal.
- Sin degradés ni velos sobre fotos, salvo que tengan texto encima.

## Tipografía

| Elemento | Escritorio | Teléfono |
|---|---|---|
| Título del hero | clamp(44px, 3.6vw, 64px), peso 700, line-height 1.08, max-width 15ch, corte de línea a mano | 30 a 36 px |
| Bajada del hero | clamp(20px, 1.3vw, 24px), line-height 1.5, max-width 38ch | 18 a 19 px |
| Título de sección | 44 px, peso 700, line-height 1.1, letter-spacing -0.01em | 30 px |
| Bajada de sección | 24 px, line-height 1.4 | 20 px |
| Texto de lectura | 18 px (16 como mínimo absoluto) | 17 px o más |
| Rótulos | 15 px | |

Texto alineado a la izquierda, sin justificar y sin cortar palabras (`hyphens: manual`).

## Encabezado de sección (opcional)
- El título va en una banda del color principal, con texto blanco y `display: inline-flex`. Padding `14px 64px 14px
  28px` y borde derecho cortado en diagonal: `clip-path: polygon(0 0, 100% 0, calc(100% - 24px) 100%, 0 100%)`.
- Debajo, pegada, va la bajada en una franja clara del mismo tono, con texto oscuro (contraste de 8:1 aprox.), el
  mismo padding y el mismo corte.
- En el teléfono el padding es `12px 44px 12px 18px`.

## Botones
- Medidas:
  - Alto de 64 px en escritorio y 56 en teléfono.
  - Padding horizontal de 34 a 36 px y borde de 2 px.
  - Letra de 18 px (17 en teléfono), mayúsculas, peso 700, letter-spacing 0.04em.
  - Esquina viva o casi viva.
- El texto es un verbo en infinitivo y lo que se encuentra ("Ver ofertas"). Va un solo botón por bloque.
- Botón secundario: fondo blanco, borde y texto del color principal. Al pasar el mouse se llena del color
  principal y el texto queda blanco.
- Ícono de 20 px a la derecha con gap de 12 px. Si el enlace es externo, lleva el ícono de "abre otro sitio".
- Foco: `outline: 3px solid`, blanco sobre fondo de color y del color principal sobre blanco, con offset de 3 a
  4 px.
- En el teléfono, el botón principal va a ancho completo o centrado. Todo control táctil mide 48 px o más y queda
  separado de los demás.

## Tarjetas
- Fondo blanco, `--radio: 12px` en todo el sitio, borde de 1 px gris azulado claro y sombra suave. Con foto,
  `overflow: hidden`.
- La tarjeta entera es el enlace (`<a>`), sin "Leer más" suelto.
- Al pasar el mouse:
  - Transición de .22s en borde, sombra, transform y fondo.
  - Sube 3 px y toma un anillo del color principal: `0 0 0 1px <principal>, 0 12px 26px <principal al 16 %>`.
  - La parte de texto se llena del color principal, con el texto blanco.
- En el teléfono, el mismo efecto va en `:active`.
- Todas las tarjetas de un grupo miden lo mismo. Los íconos son propios y rellenos.
- En el teléfono van en una columna, o en un carrusel con `scroll-snap-type: x mandatory`, tarjetas al 86 % del
  ancho y una flecha de 48 px o más.

## Espacios
- Caja de contenido de 1200 a 1264 px, que arranca en la vertical del logo.
- 80 px arriba y abajo de cada sección, y 32 px entre el encabezado y el contenido.
- Fondos de sección apenas tintados del color principal. Las secciones destacadas van en el color principal sólido.
- El hero mide lo que queda de la primera pantalla después del header: `min-height: clamp(500px, calc(100svh -
  <header>), 660px)`.
- En el teléfono, si la foto va de fondo y el texto abajo, la foto no ocupa el alto completo: `height: calc(100% -
  <bloque de texto>)`, con un fundido de 120 px.

## Movimiento y verificación
- Un carrusel automático se frena con el puntero encima o con el foco adentro, y para del todo al tocar una flecha
  o un punto. Se respeta `prefers-reduced-motion`.
- Objetivo WCAG 2.2 AA: todo se usa con teclado y tiene foco visible.
- Medir en el navegador en 1920 y 1366 de escritorio, 768 y 1024 de tablet, y 360, 390 y 412 de teléfono. No
  debe haber scroll horizontal.
- Las reglas de ancho fijo de escritorio van dentro de `@media (min-width: 761px)`.
