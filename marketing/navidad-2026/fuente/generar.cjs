// =============================================================
//  ARTES DE LA CAMPAÑA DE NAVIDAD 2026
//
//  Cada pieza es una página HTML con la marca de Kona (rosa, fucsia,
//  navy, Jost y Sacramento) y las fotos reales de public/products.
//  Este script las abre en Chromium y guarda cada una como PNG en
//  ../artes, al tamaño exacto que pide cada formato.
//
//  Las campañas (ver ../README.md y la propuesta en PDF):
//   1. Regalos que suman (14-24 dic): lleva 2 = 10%, lleva 3 o más = 15%.
//   2. Pantalones Dril a S/ 89 (14-31 dic): liquidación del stock más grande.
//   3. Envío gratis en Lima desde S/ 199 (14-24 dic) y "llega antes de Navidad".
//   4. Año Nuevo: amarillo para la suerte, blanco para la paz (26-31 dic).
//
//  Para cambiar una fecha, un texto o una foto: se cambia aquí y se
//  vuelve a correr:   node marketing/navidad-2026/fuente/generar.cjs
//  (el video del reel lo arma armar-reel.sh después).
// =============================================================

const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const AQUI = __dirname;
const RAIZ = path.resolve(AQUI, "../../..");
const SALIDA = path.resolve(AQUI, "../artes");
const FOTO = (p) => "file://" + path.join(RAIZ, "public", p);
const FUENTES = "file://" + path.join(AQUI, "fuentes") + "/";

// ---- Lo que dice cada campaña (cambiar aquí) ---------------------------
const REGALOS = {
  fechas: "del 14 al 24 de diciembre",
  letraChica:
    "Descuento por cantidad en un mismo pedido: 2 prendas 10%, 3 o más 15%. No se suma a los Pantalones Dril a S/ 89. Del 14 al 24 de diciembre de 2026 en konamoda.pe.",
};
const DRIL = { precio: 89, antes: 109, fechas: "del 14 al 31 de diciembre" };
const ENVIO = { desde: 199, fechas: "del 14 al 24 de diciembre" };
const LLEGA = { hasta: "22 de diciembre" }; // CONFIRMAR con el courier
const ANIO_NUEVO = { fechas: "del 26 al 31 de diciembre", envioDesde: 149 };

// ---- Fotos elegidas -----------------------------------------------------
const F = {
  duoDreams: "/products/vestido-dreams-verde-3.webp", // dos amigas, vestidos de flores
  dreams: "/products/vestido-dreams-verde-1.webp",
  woolly: "/products/cafarena-woolly-fucsia-2.webp",
  duoWoolly: "/products/cafarena-woolly-fucsia-3.webp",
  rosas: "/products/shorts-holiday-fucsia-2-3.webp", // shorts fucsia con rosas
  pams: "/products/dress-pams-verde-2.png", // vestido verde girando
  chaleco: "/products/chaleco-lazos-denim-1.webp", // alta resolución
  duoFlowers: "/products/vestidos-flowers-beige-2.webp",
  // Dril: rojo, azul, blanco, negro, camel
  drilRojo: "/products/pantalon-dril-luna-1.webp",
  drilAzul: "/products/pantalon-dril-sami-1.webp",
  drilBlanco: "/products/pantalon-dril-sami-2.webp",
  drilNegro: "/products/pantalon-dril-killa-2-1.webp",
  drilCamel: "/products/pantalon-dril-sami-3.webp",
  // Año Nuevo
  cloud: "/products/cardigan-cloud-amarillo-1.webp",
  cloud2: "/products/cardigan-cloud-amarillo-6.webp",
  vainilla: "/products/shorts-holiday-fucsia-5.webp", // Shorts Holiday Vainilla
};

const CARRUSEL = [
  { foto: "/products/vestido-dreams-verde-1.webp", nombre: "Vestido Dreams", color: "Verde", precio: 145, pos: "50% 30%" },
  { foto: "/products/dress-pams-verde-2.png", nombre: "Dress Pams", color: "Verde pastel", precio: 115, pos: "50% 40%" },
  { foto: "/products/shorts-holiday-fucsia-2-3.webp", nombre: "Shorts Holiday", color: "Fucsia", precio: 129, pos: "50% 40%" },
  { foto: "/products/chaleco-lazos-denim-1.webp", nombre: "Chaleco Lazos", color: "Denim", precio: 139, pos: "50% 30%" },
  { foto: "/products/cardigan-cloud-amarillo-1.webp", nombre: "Cárdigan Cloud", color: "Amarillo", precio: 119, pos: "50% 30%" },
  { foto: "/products/palazzo-jean-baggy-3.webp", nombre: "Palazzo Baggy", color: "Jean", precio: 159, pos: "50% 40%" },
];

// ---- Estilos de la marca ------------------------------------------------
const CSS = `
@import url("${FUENTES}fonts.css");
:root{--rosa:#f3d5e4;--fucsia:#a90061;--magenta:#b3025f;--navy:#303a74;--oro:#c9a24a;--amarillo:#f6d36b;--crema:#fff7f2}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:100%;height:100%}
body{font-family:'Jost',sans-serif;color:var(--navy);background:var(--rosa);position:relative;overflow:hidden;-webkit-font-smoothing:antialiased}
.abs{position:absolute}
.script{font-family:'Sacramento',cursive;font-weight:400;color:var(--fucsia);line-height:1}
.foto{position:absolute;background-size:cover;background-position:center;overflow:hidden}
.arco{border-radius:999px 999px 28px 28px;border:12px solid #fff;box-shadow:0 18px 40px rgba(48,58,116,.18)}
.marco{border:12px solid #fff;box-shadow:0 18px 40px rgba(48,58,116,.18);border-radius:22px}
.cinta{position:absolute;left:-60px;right:-60px;background:var(--magenta);color:#fff;font-weight:600;letter-spacing:.14em;white-space:nowrap;overflow:hidden;display:flex;align-items:center;box-shadow:0 8px 22px rgba(120,0,60,.25)}
.chispa{position:absolute;color:var(--oro);line-height:1}
.mayus{text-transform:uppercase}
.centro{left:0;right:0;text-align:center}
.chica{font-weight:400;color:#5a5c7e;text-align:center}
.logo{position:absolute;background:url(${FOTO("/logo-kona.webp")}) center/contain no-repeat}
.tramos{position:absolute;left:0;right:0;display:flex;justify-content:center;gap:34px}
.tramo{background:#fff;border-radius:28px;padding:18px 34px 22px;text-align:center;box-shadow:0 12px 30px rgba(48,58,116,.12)}
.tramo .q{font-weight:700;letter-spacing:.14em;color:var(--navy)}
.tramo .p{font-weight:800;color:var(--fucsia);line-height:.9}
.tramo .p small{font-size:.38em;font-weight:700;letter-spacing:.03em;margin-left:6px}
.pastilla{position:absolute;background:var(--rosa);color:var(--fucsia);border-radius:999px;font-weight:800;letter-spacing:.03em}
`;

const cinta = (texto, { top, alto = 72, tam = 30, giro = -3, fondo }) => {
  const t = (texto + "  ♡  ").repeat(8);
  return `<div class="cinta" style="top:${top}px;height:${alto}px;font-size:${tam}px;transform:rotate(${giro}deg);${fondo ? `background:${fondo}` : ""}"><span style="padding-left:20px">${t}</span></div>`;
};

const chispas = (lista) =>
  lista.map(([x, y, s, c]) => `<div class="chispa" style="left:${x}px;top:${y}px;font-size:${s}px;${c ? `color:${c}` : ""}">✦</div>`).join("");

const foto = (src, { x, y, w, h, pos = "center", clase = "" }) =>
  `<div class="foto ${clase}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:url('${FOTO(src)}');background-position:${pos}"></div>`;

// "LLEVA 2 → 10% OFF · LLEVA 3 → 15% OFF"
const tramos = ({ top, tam = 130 }) => `
  <div class="tramos" style="top:${top}px">
    <div class="tramo"><div class="q" style="font-size:${tam * 0.26}px">LLEVA 2</div><div class="p" style="font-size:${tam}px">10%<small>OFF</small></div></div>
    <div class="tramo"><div class="q" style="font-size:${tam * 0.26}px">LLEVA 3+</div><div class="p" style="font-size:${tam}px">15%<small>OFF</small></div></div>
  </div>`;

// ---- Las piezas -----------------------------------------------------------
const piezas = [];
const pieza = (nombre, w, h, cuerpo) => piezas.push({ nombre, w, h, cuerpo });

// 1. REGALOS QUE SUMAN — "una para ti, otra para regalar"
pieza("1-regalos_feed_1080x1350", 1080, 1350, `
  ${foto(F.duoDreams, { x: 60, y: 56, w: 520, h: 680, pos: "50% 35%", clase: "arco" })}
  <div class="script abs" style="left:600px;top:100px;font-size:132px;transform:rotate(-7deg)">Navidad</div>
  <div class="abs" style="left:625px;top:300px;font-size:52px;font-weight:500;line-height:1.15">Una para ti,<br>otra para<br><span style="color:var(--fucsia);font-weight:700">regalar.</span></div>
  <div class="logo" style="left:760px;top:560px;width:170px;height:150px"></div>
  ${chispas([[980, 70, 46], [600, 470, 30], [1010, 470, 26, "var(--fucsia)"], [930, 250, 22]])}
  ${cinta("REGALOS QUE SUMAN  ♡  NAVIDAD KONA", { top: 790 })}
  ${tramos({ top: 915, tam: 130 })}
  <div class="abs centro" style="top:1150px;font-size:34px;font-weight:500">${REGALOS.fechas} · konamoda.pe</div>
  <div class="chica abs" style="left:70px;right:70px;top:1235px;font-size:18px;line-height:1.35">${REGALOS.letraChica}</div>
`);

pieza("1-regalos_story_1080x1920", 1080, 1920, `
  <div class="logo" style="left:445px;top:150px;width:190px;height:120px"></div>
  ${foto(F.duoDreams, { x: 220, y: 270, w: 640, h: 820, pos: "50% 35%", clase: "arco" })}
  <div class="script abs" style="left:70px;top:975px;font-size:170px;transform:rotate(-8deg);text-shadow:0 4px 0 #fff">Navidad</div>
  ${chispas([[150, 360, 54], [880, 330, 40, "var(--fucsia)"], [900, 900, 34], [120, 760, 30]])}
  ${cinta("UNA PARA TI  ♡  OTRA PARA REGALAR", { top: 1165, alto: 78, tam: 32 })}
  <div class="abs centro mayus" style="top:1290px;font-size:46px;font-weight:700;letter-spacing:.12em">Regalos que suman</div>
  ${tramos({ top: 1370, tam: 140 })}
  <div class="abs centro" style="top:1612px;font-size:36px;font-weight:500">${REGALOS.fechas}</div>
  <div class="abs centro" style="top:1666px;font-size:30px;font-weight:600;color:var(--fucsia)">konamoda.pe</div>
`);

// 2. COLLAGE — la misma oferta con la línea de los banners de la web
pieza("2-collage_feed_1080x1350", 1080, 1350, `
  ${foto(F.woolly, { x: 0, y: 0, w: 360, h: 700, pos: "50% 30%" })}
  ${foto(F.dreams, { x: 360, y: 0, w: 360, h: 700, pos: "50% 30%" })}
  ${foto(F.rosas, { x: 720, y: 0, w: 360, h: 700, pos: "45% 40%" })}
  ${cinta("REGALOS QUE SUMAN  ♡  NAVIDAD KONA", { top: 672 })}
  <div class="script abs centro" style="top:770px;font-size:130px">Navidad</div>
  ${tramos({ top: 915, tam: 125 })}
  <div class="abs centro" style="top:1150px;font-size:32px;font-weight:500">${REGALOS.fechas} · konamoda.pe</div>
  <div class="chica abs" style="left:70px;right:70px;top:1235px;font-size:18px;line-height:1.35">${REGALOS.letraChica}</div>
  ${chispas([[150, 800, 44], [880, 790, 36, "var(--fucsia)"]])}
`);

pieza("2-collage_story_1080x1920", 1080, 1920, `
  <div class="logo" style="left:445px;top:140px;width:190px;height:120px"></div>
  ${foto(F.woolly, { x: 40, y: 290, w: 330, h: 640, pos: "50% 30%", clase: "marco" })}
  ${foto(F.dreams, { x: 375, y: 290, w: 330, h: 640, pos: "50% 30%", clase: "marco" })}
  ${foto(F.rosas, { x: 710, y: 290, w: 330, h: 640, pos: "45% 40%", clase: "marco" })}
  ${cinta("REGALOS QUE SUMAN  ♡  NAVIDAD KONA", { top: 965, alto: 78, tam: 32 })}
  <div class="script abs centro" style="top:1090px;font-size:170px">Navidad</div>
  ${tramos({ top: 1300, tam: 140 })}
  <div class="abs centro" style="top:1560px;font-size:36px;font-weight:500">${REGALOS.fechas}</div>
  <div class="abs centro" style="top:1615px;font-size:30px;font-weight:600;color:var(--fucsia)">konamoda.pe</div>
  ${chispas([[120, 1120, 50], [900, 1110, 40, "var(--fucsia)"]])}
`);

// 3. NAVIDAD EN VERANO — en Lima diciembre es verano
const degradado = `<div class="abs" style="left:0;right:0;bottom:0;height:62%;background:linear-gradient(to bottom,rgba(48,58,116,0),rgba(48,58,116,.55) 45%,rgba(48,58,116,.88))"></div>`;
const sombra = "text-shadow:0 3px 24px rgba(0,0,0,.45)";
pieza("3-verano_feed_1080x1350", 1080, 1350, `
  ${foto(F.chaleco, { x: 0, y: 0, w: 1080, h: 1350, pos: "50% 25%" })}
  ${degradado}
  <div class="script abs" style="left:70px;top:760px;font-size:160px;color:#fff;transform:rotate(-6deg);${sombra}">Navidad</div>
  <div class="abs" style="left:90px;top:925px;font-size:66px;font-weight:700;color:#fff">en verano <span style="color:var(--amarillo)">☀</span></div>
  <div class="abs" style="left:92px;top:1010px;font-size:34px;color:#fff">Looks frescos para las fiestas en Lima.</div>
  <div class="pastilla" style="left:90px;top:1090px;padding:16px 36px;font-size:38px">LLEVA 2: 10% · LLEVA 3: 15%</div>
  <div class="abs" style="left:92px;top:1200px;font-size:28px;font-weight:500;color:#fff">${REGALOS.fechas} · konamoda.pe</div>
  ${chispas([[880, 780, 50, "var(--amarillo)"], [960, 900, 30, "#fff"], [800, 700, 24, "#fff"]])}
`);

pieza("3-verano_story_1080x1920", 1080, 1920, `
  ${foto(F.chaleco, { x: 0, y: 0, w: 1080, h: 1920, pos: "45% 30%" })}
  ${degradado}
  <div class="script abs" style="left:70px;top:1050px;font-size:180px;color:#fff;transform:rotate(-6deg);${sombra}">Navidad</div>
  <div class="abs" style="left:90px;top:1235px;font-size:74px;font-weight:700;color:#fff">en verano <span style="color:var(--amarillo)">☀</span></div>
  <div class="abs" style="left:92px;top:1330px;font-size:38px;color:#fff">Looks frescos para las fiestas en Lima.</div>
  <div class="pastilla" style="left:90px;top:1420px;padding:18px 40px;font-size:42px">LLEVA 2: 10% · LLEVA 3: 15%</div>
  <div class="abs" style="left:92px;top:1540px;font-size:32px;font-weight:500;color:#fff">${REGALOS.fechas} · konamoda.pe</div>
  ${chispas([[880, 1080, 56, "var(--amarillo)"], [960, 1210, 32, "#fff"]])}
`);

// 4. PANTALONES DRIL A S/ 89 — el stock más grande de la tienda
const drilFotos = [F.drilRojo, F.drilAzul, F.drilBlanco, F.drilNegro];
const precioDril = (top, tam) => `
  <div class="abs centro" style="top:${top}px">
    <span style="font-size:${tam * 0.3}px;font-weight:500;color:#7a7c9e;text-decoration:line-through;margin-right:18px">S/ ${DRIL.antes}</span>
    <span style="font-size:${tam}px;font-weight:800;color:var(--fucsia)">S/ ${DRIL.precio}</span>
  </div>`;
pieza("4-dril_feed_1080x1350", 1080, 1350, `
  ${drilFotos.map((src, i) => foto(src, { x: i * 270, y: 0, w: 270, h: 700, pos: "50% 55%" })).join("")}
  ${cinta("ROJO  ♡  AZUL  ♡  BLANCO  ♡  NEGRO  ♡  CAMEL", { top: 672 })}
  <div class="abs centro mayus" style="top:790px;font-size:60px;font-weight:700;letter-spacing:.1em">Pantalones Dril</div>
  <div class="abs centro" style="top:870px;font-size:34px;font-weight:400"><span class="script" style="font-size:60px">tu rojo navideño</span> · stretch, tiro alto, del 28 al 34</div>
  ${precioDril(925, 210)}
  <div class="abs centro" style="top:1180px;font-size:32px;font-weight:500">${DRIL.fechas} · konamoda.pe</div>
  ${chispas([[90, 820, 40], [960, 1120, 32, "var(--fucsia)"]])}
`);

pieza("4-dril_story_1080x1920", 1080, 1920, `
  <div class="logo" style="left:445px;top:140px;width:190px;height:120px"></div>
  ${drilFotos.map((src, i) => foto(src, { x: 30 + i * 258, y: 290, w: 246, h: 720, pos: "50% 55%", clase: "marco" })).join("")}
  ${cinta("ROJO  ♡  AZUL  ♡  BLANCO  ♡  NEGRO  ♡  CAMEL", { top: 1040, alto: 78, tam: 32 })}
  <div class="abs centro mayus" style="top:1170px;font-size:68px;font-weight:700;letter-spacing:.1em">Pantalones Dril</div>
  <div class="abs centro" style="top:1255px;font-size:38px">Stretch, tiro alto, del 28 al 34</div>
  ${precioDril(1310, 230)}
  <div class="abs centro" style="top:1585px;font-size:36px;font-weight:500">${DRIL.fechas}</div>
  <div class="abs centro" style="top:1640px;font-size:30px;font-weight:600;color:var(--fucsia)">konamoda.pe</div>
`);

// 5. ENVÍO GRATIS y LLEGA ANTES DE NAVIDAD (historias y estados)
pieza("5-envio-gratis_story_1080x1920", 1080, 1920, `
  <div class="logo" style="left:400px;top:230px;width:280px;height:190px"></div>
  <div class="abs centro" style="top:560px;font-size:200px">🚚</div>
  <div class="abs centro mayus" style="top:820px;font-size:96px;font-weight:800;color:var(--fucsia);line-height:1">Envío<br>gratis</div>
  <div class="abs centro" style="top:1050px;font-size:52px;font-weight:600">en Lima, por compras<br>desde S/ ${ENVIO.desde}</div>
  ${cinta("REGALOS QUE SUMAN  ♡  NAVIDAD KONA", { top: 1260, alto: 74, tam: 30 })}
  <div class="abs centro" style="top:1400px;font-size:38px;font-weight:500">${ENVIO.fechas}</div>
  <div class="abs centro" style="top:1460px;font-size:32px;font-weight:600;color:var(--fucsia)">konamoda.pe</div>
  ${chispas([[170, 600, 56], [860, 620, 46, "var(--fucsia)"], [150, 1000, 34], [900, 1010, 34]])}
`);

pieza("5-llega-antes_story_1080x1920", 1080, 1920, `
  <div class="logo" style="left:400px;top:230px;width:280px;height:190px"></div>
  <div class="script abs centro" style="top:520px;font-size:150px">¡Último llamado!</div>
  <div class="abs centro" style="top:720px;font-size:56px;font-weight:600;line-height:1.25">Pide hasta el</div>
  <div class="abs centro mayus" style="top:800px;font-size:110px;font-weight:800;color:var(--fucsia);line-height:1">${LLEGA.hasta.replace(" de ", "<br>de ")}</div>
  <div class="abs centro" style="top:1070px;font-size:56px;font-weight:600;line-height:1.25">y te llega antes<br>de Navidad 🎁</div>
  <div class="abs centro" style="top:1240px;font-size:34px;color:#5a5c7e">Envíos en Lima Metropolitana</div>
  ${cinta("LLEVA 2: 10%  ♡  LLEVA 3: 15%  ♡  DRIL A S/ 89", { top: 1360, alto: 74, tam: 30 })}
  <div class="abs centro" style="top:1500px;font-size:34px;font-weight:600;color:var(--fucsia)">konamoda.pe</div>
  ${chispas([[150, 560, 50], [880, 540, 44, "var(--fucsia)"]])}
`);

// 6. AÑO NUEVO — amarillo para la suerte, blanco para la paz
const fondoAnio = "background:linear-gradient(180deg,#fff7dd 0%,#fdeec0 100%)";
pieza("6-anio-nuevo_feed_1080x1350", 1080, 1350, `
  <div class="abs" style="inset:0;${fondoAnio}"></div>
  ${foto(F.cloud, { x: 60, y: 60, w: 470, h: 600, pos: "50% 30%", clase: "arco" })}
  ${foto(F.drilBlanco, { x: 550, y: 60, w: 470, h: 600, pos: "50% 55%", clase: "arco" })}
  <div class="script abs centro" style="top:690px;font-size:120px;color:var(--navy)">Año Nuevo</div>
  <div class="abs centro" style="top:840px;font-size:56px;font-weight:700;line-height:1.2"><span style="color:#c99a00">Amarillo</span> para la suerte,<br>blanco para la paz.</div>
  <div class="abs centro" style="top:1010px;font-size:34px">Cárdigan Cloud · Shorts Holiday Vainilla · Dril blanco a S/ ${DRIL.precio}</div>
  <div class="abs" style="left:240px;right:240px;top:1080px;text-align:center;background:var(--navy);color:#fff;border-radius:999px;padding:16px 0;font-size:36px;font-weight:700">Envío gratis en Lima desde S/ ${ANIO_NUEVO.envioDesde}</div>
  <div class="abs centro" style="top:1190px;font-size:30px;font-weight:500">${ANIO_NUEVO.fechas} · konamoda.pe</div>
  ${chispas([[80, 700, 44, "#c99a00"], [960, 700, 40, "#c99a00"], [100, 1180, 30, "#c99a00"], [950, 1180, 30, "#c99a00"]])}
  <div class="logo" style="left:930px;top:1250px;width:120px;height:80px"></div>
`);

pieza("6-anio-nuevo_story_1080x1920", 1080, 1920, `
  <div class="abs" style="inset:0;${fondoAnio}"></div>
  <div class="logo" style="left:445px;top:140px;width:190px;height:120px"></div>
  ${foto(F.cloud2, { x: 60, y: 290, w: 470, h: 720, pos: "50% 30%", clase: "arco" })}
  ${foto(F.vainilla, { x: 550, y: 290, w: 470, h: 720, pos: "50% 40%", clase: "arco" })}
  <div class="script abs centro" style="top:1040px;font-size:150px;color:var(--navy)">Año Nuevo</div>
  <div class="abs centro" style="top:1220px;font-size:62px;font-weight:700;line-height:1.2"><span style="color:#c99a00">Amarillo</span> para la suerte,<br>blanco para la paz.</div>
  <div class="abs" style="left:200px;right:200px;top:1420px;text-align:center;background:var(--navy);color:#fff;border-radius:999px;padding:18px 0;font-size:40px;font-weight:700">Envío gratis en Lima desde S/ ${ANIO_NUEVO.envioDesde}</div>
  <div class="abs centro" style="top:1540px;font-size:36px;font-weight:500">${ANIO_NUEVO.fechas}</div>
  <div class="abs centro" style="top:1595px;font-size:30px;font-weight:600;color:var(--fucsia)">konamoda.pe</div>
  ${chispas([[90, 1060, 50, "#c99a00"], [940, 1060, 44, "#c99a00"]])}
`);

// 7. CARRUSEL 1080x1080 (Instagram y anuncio de carrusel)
pieza("7-carrusel_01_portada_1080x1080", 1080, 1080, `
  ${foto(F.duoWoolly, { x: 70, y: 70, w: 430, h: 560, pos: "50% 30%", clase: "marco" })}
  ${foto(F.duoFlowers, { x: 580, y: 70, w: 430, h: 560, pos: "50% 35%", clase: "marco" })}
  ${cinta("IDEAS PARA REGALAR  ♡  Y REGALARTE", { top: 610, alto: 66, tam: 28 })}
  <div class="script abs centro" style="top:700px;font-size:120px">Navidad</div>
  <div class="abs centro mayus" style="top:840px;font-size:44px;font-weight:700;letter-spacing:.1em">Lleva 2: <span style="color:var(--fucsia)">10%</span> · Lleva 3: <span style="color:var(--fucsia)">15%</span></div>
  <div class="abs centro" style="top:920px;font-size:30px;font-weight:500">Desliza y arma tu combo →</div>
  <div class="logo" style="left:920px;top:960px;width:120px;height:90px"></div>
  ${chispas([[100, 730, 38], [930, 720, 32, "var(--fucsia)"]])}
`);

CARRUSEL.forEach((p, i) => {
  const n = String(i + 2).padStart(2, "0");
  const slug = p.nombre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");
  pieza(`7-carrusel_${n}_${slug}_1080x1080`, 1080, 1080, `
    ${foto(p.foto, { x: 70, y: 70, w: 520, h: 800, pos: p.pos, clase: "arco" })}
    <div class="abs" style="left:640px;top:250px;font-size:30px;font-weight:600;letter-spacing:.18em;color:var(--fucsia)">REGALO ${i + 1}/${CARRUSEL.length}</div>
    <div class="abs" style="left:640px;top:300px;font-size:52px;font-weight:700;line-height:1.05">${p.nombre}</div>
    <div class="abs" style="left:642px;top:372px;font-size:34px;color:#5a5c7e">${p.color}</div>
    <div class="abs" style="left:640px;top:450px;font-size:96px;font-weight:800;color:var(--fucsia)">S/ ${p.precio}</div>
    <div class="abs" style="left:640px;top:600px;background:var(--magenta);color:#fff;border-radius:999px;padding:12px 26px;font-size:28px;font-weight:700;letter-spacing:.04em">LLEVA 2: 10% OFF</div>
    <div class="abs" style="left:642px;top:690px;font-size:28px;font-weight:500">konamoda.pe</div>
    ${cinta("REGALOS QUE SUMAN  ♡  NAVIDAD KONA", { top: 935, alto: 62, tam: 26, giro: -2 })}
    ${chispas([[960, 110, 40], [620, 820, 30, "var(--fucsia)"], [990, 800, 24]])}
  `);
});

pieza("7-carrusel_08_cierre_1080x1080", 1080, 1080, `
  <div class="logo" style="left:400px;top:90px;width:280px;height:200px"></div>
  <div class="script abs centro" style="top:300px;font-size:110px">Feliz Navidad</div>
  <div class="abs centro mayus" style="top:450px;font-size:44px;font-weight:700;letter-spacing:.08em">Lleva 2: <span style="color:var(--fucsia)">10%</span> · Lleva 3: <span style="color:var(--fucsia)">15%</span></div>
  <div class="abs centro" style="top:530px;font-size:34px;font-weight:500">${REGALOS.fechas}</div>
  <div class="abs" style="left:190px;right:190px;top:630px;text-align:center;font-size:32px;line-height:1.6">
    Pide en <b style="color:var(--fucsia)">konamoda.pe</b><br>Tarjeta, Yape o Plin<br>Envío gratis en Lima desde S/ ${ENVIO.desde}
  </div>
  <div class="chica abs" style="left:110px;right:110px;top:910px;font-size:19px;line-height:1.35">${REGALOS.letraChica}</div>
  ${chispas([[180, 320, 44], [860, 300, 38, "var(--fucsia)"], [140, 620, 28], [910, 640, 30]])}
`);

// 8. CUADROS DEL REEL (9:16). armar-reel.sh los une en un video de ~14 s.
const cuadroReel = (n, cuerpo) => pieza(`reel/cuadro_${n}`, 1080, 1920, cuerpo);
cuadroReel("1", `
  ${foto(F.duoDreams, { x: 200, y: 400, w: 680, h: 870, pos: "50% 35%", clase: "arco" })}
  <div class="abs" style="left:60px;right:60px;top:1340px;text-align:center;font-size:72px;font-weight:700;line-height:1.1">¿Ya tienes tu look<br>para <span class="script" style="font-size:130px;font-weight:400">Navidad</span>?</div>
  ${chispas([[120, 380, 50], [900, 360, 40, "var(--fucsia)"]])}
`);
[[F.woolly, "Para la cena familiar"], [F.pams, "Para el almuerzo del 25"], [F.rosas, "Para el intercambio"], [F.chaleco, "Para ti, porque te lo mereces"]].forEach(([src, txt], i) =>
  cuadroReel(String(i + 2), `
    ${foto(src, { x: 200, y: 400, w: 680, h: 870, pos: "50% 30%", clase: "marco" })}
    <div class="abs" style="left:60px;right:60px;top:1340px;text-align:center;font-size:66px;font-weight:700;line-height:1.15">${txt}</div>
    ${chispas([[110, 340, 46], [910, 330, 38, "var(--fucsia)"]])}
  `));
cuadroReel("6", `
  <div class="logo" style="left:400px;top:260px;width:280px;height:200px"></div>
  <div class="script abs centro" style="top:520px;font-size:190px">Navidad</div>
  <div class="abs centro mayus" style="top:760px;font-size:54px;font-weight:700;letter-spacing:.12em">Regalos que suman</div>
  ${tramos({ top: 860, tam: 150 })}
  <div class="abs centro" style="top:1120px;font-size:40px;font-weight:500">${REGALOS.fechas}</div>
  <div class="abs" style="left:290px;right:290px;top:1230px;text-align:center;background:var(--magenta);color:#fff;border-radius:999px;padding:22px 0;font-size:44px;font-weight:700">konamoda.pe</div>
  ${chispas([[150, 560, 56], [880, 540, 46, "var(--fucsia)"]])}
`);

// ---- Render ---------------------------------------------------------------
(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  const solo = process.argv[2]; // opcional: solo las piezas que empiezan así
  const html = path.join(AQUI, ".pieza.html");
  for (const p of piezas) {
    if (solo && !p.nombre.startsWith(solo)) continue;
    await pagina.setViewportSize({ width: p.w, height: p.h });
    // Se abre como archivo (no setContent) para que Chromium deje cargar
    // las fuentes y las fotos locales.
    fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${p.cuerpo}</body></html>`);
    await pagina.goto("file://" + html, { waitUntil: "load" });
    await pagina.evaluate(() => document.fonts.ready);
    const destino = path.join(SALIDA, p.nombre + ".png");
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    await pagina.screenshot({ path: destino });
    console.log("✓", p.nombre);
  }
  await navegador.close();
  fs.rmSync(html, { force: true });
})();
