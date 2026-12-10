// =============================================================
//  ARTES DE LA CAMPAÑA DE NAVIDAD 2026
//
//  Cada pieza es una página HTML con la marca de Kona (rosa, fucsia,
//  navy, Jost y Sacramento) y las fotos reales de public/products.
//  Este script las abre en Chromium y guarda cada una como PNG en
//  ../artes, al tamaño exacto que pide cada formato.
//
//  Para cambiar una fecha, un texto o una foto: se cambia aquí y se
//  vuelve a correr:   node marketing/navidad-2026/fuente/generar.cjs
//  (el video del reel lo arma ffmpeg con armar-reel.sh después).
// =============================================================

const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const AQUI = __dirname;
const RAIZ = path.resolve(AQUI, "../../..");
const SALIDA = path.resolve(AQUI, "../artes");
const FOTO = (p) => "file://" + path.join(RAIZ, "public", p);
const FUENTES = "file://" + path.join(AQUI, "fuentes") + "/";

// ---- Lo que dice la campaña (cambiar aquí) ------------------------
const PROMO = {
  fechas: "del 14 al 24 de diciembre",
  letraChica:
    "El 50% se aplica a la prenda de menor precio. Del 14 al 24 de diciembre de 2026 en konamoda.pe.",
};

// ---- Fotos elegidas -------------------------------------------------
const F = {
  duoDreams: "/products/vestido-dreams-verde-3.webp", // dos amigas, vestidos de flores
  dreams: "/products/vestido-dreams-verde-1.webp",
  woolly: "/products/cafarena-woolly-fucsia-2.webp",
  duoWoolly: "/products/cafarena-woolly-fucsia-3.webp",
  rosas: "/products/shorts-holiday-fucsia-2-3.webp", // shorts fucsia con rosas
  pams: "/products/dress-pams-verde-2.png", // vestido verde girando
  chaleco: "/products/chaleco-lazos-denim-1.webp", // alta resolución
  palazzo: "/products/palazzo-jean-baggy-3.webp", // alta resolución
  cloud: "/products/cardigan-cloud-amarillo-1.webp",
  duoFlowers: "/products/vestidos-flowers-beige-2.webp",
};

const CARRUSEL = [
  { foto: "/products/vestido-dreams-verde-1.webp", nombre: "Vestido Dreams", color: "Verde", precio: 145, pos: "50% 30%" },
  { foto: "/products/dress-pams-verde-2.png", nombre: "Dress Pams", color: "Verde pastel", precio: 115, pos: "50% 40%" },
  { foto: "/products/shorts-holiday-fucsia-2-3.webp", nombre: "Shorts Holiday", color: "Fucsia", precio: 129, pos: "50% 40%" },
  { foto: "/products/chaleco-lazos-denim-1.webp", nombre: "Chaleco Lazos", color: "Denim", precio: 139, pos: "50% 30%" },
  { foto: "/products/cardigan-cloud-amarillo-1.webp", nombre: "Cárdigan Cloud", color: "Amarillo", precio: 119, pos: "50% 30%" },
  { foto: "/products/palazzo-jean-baggy-3.webp", nombre: "Palazzo Baggy", color: "Jean", precio: 159, pos: "50% 40%" },
];

// ---- Estilos de la marca --------------------------------------------
const CSS = `
@import url("${FUENTES}fonts.css");
:root{--rosa:#f3d5e4;--rosa2:#f8e4ee;--fucsia:#a90061;--magenta:#b3025f;--navy:#303a74;--oro:#c9a24a;--crema:#fff7f2}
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
.oferta{display:flex;align-items:center;justify-content:center;color:var(--fucsia);font-weight:800;line-height:.85}
.oferta .num{letter-spacing:-.02em}
.oferta .lado{display:flex;flex-direction:column;align-items:flex-start;margin-left:10px}
.oferta .pct{font-weight:800}
.oferta .off{font-weight:700;letter-spacing:.04em}
.chica{font-weight:400;color:#5a5c7e;text-align:center}
.logo{position:absolute;background:url(${FOTO("/logo-kona.webp")}) center/contain no-repeat}
`;

const cinta = (texto, { top, alto = 72, tam = 30, giro = -3 }) => {
  const t = (texto + "  ♡  ").repeat(8);
  return `<div class="cinta" style="top:${top}px;height:${alto}px;font-size:${tam}px;transform:rotate(${giro}deg)"><span style="padding-left:20px">${t}</span></div>`;
};

const chispas = (lista) =>
  lista.map(([x, y, s, c]) => `<div class="chispa" style="left:${x}px;top:${y}px;font-size:${s}px;${c ? `color:${c}` : ""}">✦</div>`).join("");

const foto = (src, { x, y, w, h, pos = "center", clase = "" }) =>
  `<div class="foto ${clase}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:url('${FOTO(src)}');background-position:${pos}"></div>`;

const oferta = ({ num = 50, tam = 220, top, extra = "" }) => `
  <div class="oferta abs" style="left:0;right:0;top:${top}px;${extra}">
    <span class="num" style="font-size:${tam}px">${num}</span>
    <span class="lado"><span class="pct" style="font-size:${tam * 0.42}px">%</span><span class="off" style="font-size:${tam * 0.26}px">OFF</span></span>
  </div>`;

// ---- Las piezas -------------------------------------------------------
const piezas = [];
const pieza = (nombre, w, h, cuerpo) => piezas.push({ nombre, w, h, cuerpo });

// A. "Una para ti, otra para regalar" — la emoción del regalo
pieza("A-regalar_feed_1080x1350", 1080, 1350, `
  ${foto(F.duoDreams, { x: 60, y: 56, w: 520, h: 680, pos: "50% 35%", clase: "arco" })}
  <div class="script abs" style="left:600px;top:100px;font-size:132px;transform:rotate(-7deg)">Navidad</div>
  <div class="abs" style="left:625px;top:300px;font-size:52px;font-weight:500;line-height:1.15">Una para ti,<br>otra para<br><span style="color:var(--fucsia);font-weight:700">regalar.</span></div>
  <div class="logo" style="left:760px;top:560px;width:170px;height:150px"></div>
  ${chispas([[980, 70, 46], [600, 470, 30], [1010, 470, 26, "var(--fucsia)"], [930, 250, 22]])}
  ${cinta("NAVIDAD KONA  ♡  LA 2DA PRENDA AL 50%", { top: 790 })}
  <div class="abs mayus" style="left:0;right:0;top:905px;text-align:center;font-size:58px;font-weight:700;letter-spacing:.12em">La 2da prenda</div>
  ${oferta({ top: 975, tam: 215 })}
  <div class="abs" style="left:0;right:0;top:1180px;text-align:center;font-size:34px;font-weight:500">${PROMO.fechas} · konamoda.pe</div>
  <div class="chica abs" style="left:80px;right:80px;top:1262px;font-size:19px">${PROMO.letraChica}</div>
`);

pieza("A-regalar_story_1080x1920", 1080, 1920, `
  <div class="logo" style="left:445px;top:150px;width:190px;height:120px"></div>
  ${foto(F.duoDreams, { x: 220, y: 270, w: 640, h: 820, pos: "50% 35%", clase: "arco" })}
  <div class="script abs" style="left:70px;top:975px;font-size:170px;transform:rotate(-8deg);text-shadow:0 4px 0 #fff">Navidad</div>
  ${chispas([[150, 360, 54], [880, 330, 40, "var(--fucsia)"], [900, 900, 34], [120, 760, 30]])}
  ${cinta("UNA PARA TI  ♡  OTRA PARA REGALAR", { top: 1165, alto: 78, tam: 32 })}
  <div class="abs mayus" style="left:0;right:0;top:1295px;text-align:center;font-size:62px;font-weight:700;letter-spacing:.12em">La 2da prenda</div>
  ${oferta({ top: 1370, tam: 235 })}
  <div class="abs" style="left:0;right:0;top:1592px;text-align:center;font-size:36px;font-weight:500">${PROMO.fechas}</div>
  <div class="abs" style="left:0;right:0;top:1648px;text-align:center;font-size:30px;font-weight:600;color:var(--fucsia)">konamoda.pe</div>
`);

// B. "2da prenda al 50%" — la oferta directa, con la misma línea de los banners de la web
pieza("B-oferta_feed_1080x1350", 1080, 1350, `
  ${foto(F.woolly, { x: 0, y: 0, w: 360, h: 700, pos: "50% 30%" })}
  ${foto(F.dreams, { x: 360, y: 0, w: 360, h: 700, pos: "50% 30%" })}
  ${foto(F.rosas, { x: 720, y: 0, w: 360, h: 700, pos: "45% 40%" })}
  ${cinta("LA 2DA PRENDA AL 50%  ♡  NAVIDAD KONA", { top: 672 })}
  <div class="script abs" style="left:0;right:0;top:770px;text-align:center;font-size:140px">Navidad</div>
  <div class="abs mayus" style="left:0;right:0;top:925px;text-align:center;font-size:54px;font-weight:700;letter-spacing:.14em">La 2da prenda</div>
  ${oferta({ top: 990, tam: 200 })}
  <div class="abs" style="left:0;right:0;top:1180px;text-align:center;font-size:32px;font-weight:500">${PROMO.fechas} · konamoda.pe</div>
  <div class="chica abs" style="left:80px;right:80px;top:1262px;font-size:19px">${PROMO.letraChica}</div>
  ${chispas([[150, 800, 44], [880, 790, 36, "var(--fucsia)"], [930, 1000, 28], [110, 1040, 26]])}
`);

pieza("B-oferta_story_1080x1920", 1080, 1920, `
  <div class="logo" style="left:445px;top:140px;width:190px;height:120px"></div>
  ${foto(F.woolly, { x: 40, y: 290, w: 330, h: 640, pos: "50% 30%", clase: "marco" })}
  ${foto(F.dreams, { x: 375, y: 290, w: 330, h: 640, pos: "50% 30%", clase: "marco" })}
  ${foto(F.rosas, { x: 710, y: 290, w: 330, h: 640, pos: "45% 40%", clase: "marco" })}
  ${cinta("LA 2DA PRENDA AL 50%  ♡  NAVIDAD KONA", { top: 965, alto: 78, tam: 32 })}
  <div class="script abs" style="left:0;right:0;top:1090px;text-align:center;font-size:170px">Navidad</div>
  <div class="abs mayus" style="left:0;right:0;top:1285px;text-align:center;font-size:62px;font-weight:700;letter-spacing:.14em">La 2da prenda</div>
  ${oferta({ top: 1360, tam: 235 })}
  <div class="abs" style="left:0;right:0;top:1590px;text-align:center;font-size:36px;font-weight:500">${PROMO.fechas}</div>
  <div class="abs" style="left:0;right:0;top:1650px;text-align:center;font-size:30px;font-weight:600;color:var(--fucsia)">konamoda.pe</div>
  ${chispas([[120, 1120, 50], [900, 1110, 40, "var(--fucsia)"], [940, 1400, 30], [100, 1440, 28]])}
`);

// C. "Navidad en verano" — en Lima diciembre es verano: looks frescos para las fiestas
const degradado = `<div class="abs" style="left:0;right:0;bottom:0;height:62%;background:linear-gradient(to bottom,rgba(48,58,116,0),rgba(48,58,116,.55) 45%,rgba(48,58,116,.85))"></div>`;
pieza("C-verano_feed_1080x1350", 1080, 1350, `
  ${foto(F.chaleco, { x: 0, y: 0, w: 1080, h: 1350, pos: "50% 25%" })}
  ${degradado}
  <div class="script abs" style="left:70px;top:760px;font-size:160px;color:#fff;transform:rotate(-6deg);text-shadow:0 3px 24px rgba(0,0,0,.45)">Navidad</div>
  <div class="abs" style="left:90px;top:925px;font-size:66px;font-weight:700;color:#fff;letter-spacing:.02em">en verano <span style="color:#ffd36b">☀</span></div>
  <div class="abs" style="left:92px;top:1010px;font-size:34px;font-weight:400;color:#fff;opacity:.95">Looks frescos para las fiestas en Lima.</div>
  <div class="abs" style="left:90px;top:1090px;background:var(--rosa);color:var(--fucsia);border-radius:999px;padding:16px 38px;font-size:44px;font-weight:800;letter-spacing:.04em">2DA PRENDA AL 50%</div>
  <div class="abs" style="left:92px;top:1200px;font-size:28px;font-weight:500;color:#fff">${PROMO.fechas} · konamoda.pe</div>
  <div class="chica abs" style="left:92px;right:60px;top:1262px;font-size:18px;color:#fff;opacity:.8;text-align:left">${PROMO.letraChica}</div>
  ${chispas([[880, 780, 50, "#ffd36b"], [960, 900, 30, "#fff"], [800, 700, 24, "#fff"]])}
`);

pieza("C-verano_story_1080x1920", 1080, 1920, `
  ${foto(F.chaleco, { x: 0, y: 0, w: 1080, h: 1920, pos: "45% 30%" })}
  ${degradado}
  <div class="script abs" style="left:70px;top:1050px;font-size:180px;color:#fff;transform:rotate(-6deg);text-shadow:0 3px 24px rgba(0,0,0,.45)">Navidad</div>
  <div class="abs" style="left:90px;top:1235px;font-size:74px;font-weight:700;color:#fff">en verano <span style="color:#ffd36b">☀</span></div>
  <div class="abs" style="left:92px;top:1330px;font-size:38px;font-weight:400;color:#fff">Looks frescos para las fiestas en Lima.</div>
  <div class="abs" style="left:90px;top:1420px;background:var(--rosa);color:var(--fucsia);border-radius:999px;padding:18px 44px;font-size:50px;font-weight:800;letter-spacing:.04em">2DA PRENDA AL 50%</div>
  <div class="abs" style="left:92px;top:1545px;font-size:32px;font-weight:500;color:#fff">${PROMO.fechas} · konamoda.pe</div>
  ${chispas([[880, 1080, 56, "#ffd36b"], [960, 1210, 32, "#fff"], [820, 990, 26, "#fff"]])}
`);

// D. Carrusel 1080x1080 (Instagram y anuncio de carrusel)
pieza("D-carrusel_01_portada_1080x1080", 1080, 1080, `
  ${foto(F.duoWoolly, { x: 70, y: 70, w: 430, h: 560, pos: "50% 30%", clase: "marco" })}
  ${foto(F.duoFlowers, { x: 580, y: 70, w: 430, h: 560, pos: "50% 35%", clase: "marco" })}
  ${cinta("IDEAS PARA REGALAR  ♡  Y REGALARTE", { top: 610, alto: 66, tam: 28 })}
  <div class="script abs" style="left:0;right:0;top:700px;text-align:center;font-size:120px">Navidad</div>
  <div class="abs mayus" style="left:0;right:0;top:840px;text-align:center;font-size:46px;font-weight:700;letter-spacing:.12em">La 2da prenda al <span style="color:var(--fucsia)">50%</span></div>
  <div class="abs" style="left:0;right:0;top:920px;text-align:center;font-size:30px;font-weight:500">Desliza y elige las tuyas →</div>
  <div class="logo" style="left:920px;top:960px;width:120px;height:90px"></div>
  ${chispas([[100, 730, 38], [930, 720, 32, "var(--fucsia)"]])}
`);

CARRUSEL.forEach((p, i) => {
  const n = String(i + 2).padStart(2, "0");
  const slug = p.nombre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");
  pieza(`D-carrusel_${n}_${slug}_1080x1080`, 1080, 1080, `
    ${foto(p.foto, { x: 70, y: 70, w: 520, h: 800, pos: p.pos, clase: "arco" })}
    <div class="abs" style="left:640px;top:250px;font-size:30px;font-weight:600;letter-spacing:.18em;color:var(--fucsia)" class="mayus">REGALO ${i + 1}/${CARRUSEL.length}</div>
    <div class="abs" style="left:640px;top:300px;font-size:52px;font-weight:700;line-height:1.05">${p.nombre}</div>
    <div class="abs" style="left:642px;top:372px;font-size:34px;font-weight:400;color:#5a5c7e">${p.color}</div>
    <div class="abs" style="left:640px;top:450px;font-size:96px;font-weight:800;color:var(--fucsia)">S/ ${p.precio}</div>
    <div class="abs" style="left:640px;top:600px;background:var(--magenta);color:#fff;border-radius:999px;padding:12px 28px;font-size:30px;font-weight:700;letter-spacing:.05em">2DA PRENDA AL 50%</div>
    <div class="abs" style="left:642px;top:690px;font-size:28px;font-weight:500">konamoda.pe</div>
    ${cinta("NAVIDAD KONA  ♡  LA 2DA PRENDA AL 50%", { top: 935, alto: 62, tam: 26, giro: -2 })}
    ${chispas([[960, 110, 40], [620, 820, 30, "var(--fucsia)"], [990, 800, 24]])}
  `);
});

pieza("D-carrusel_08_cierre_1080x1080", 1080, 1080, `
  <div class="logo" style="left:400px;top:90px;width:280px;height:200px"></div>
  <div class="script abs" style="left:0;right:0;top:300px;text-align:center;font-size:110px">Feliz Navidad</div>
  <div class="abs mayus" style="left:0;right:0;top:450px;text-align:center;font-size:48px;font-weight:700;letter-spacing:.1em">La 2da prenda al <span style="color:var(--fucsia)">50%</span></div>
  <div class="abs" style="left:0;right:0;top:530px;text-align:center;font-size:34px;font-weight:500">${PROMO.fechas}</div>
  <div class="abs" style="left:190px;right:190px;top:630px;text-align:center;font-size:32px;line-height:1.6;font-weight:400">
    Pide en <b style="color:var(--fucsia)">konamoda.pe</b><br>Tarjeta, Yape o Plin<br>Envíos a Lima y provincia
  </div>
  <div class="chica abs" style="left:110px;right:110px;top:930px;font-size:20px">${PROMO.letraChica}</div>
  ${chispas([[180, 320, 44], [860, 300, 38, "var(--fucsia)"], [140, 620, 28], [910, 640, 30]])}
`);

// E. Cuadros del reel (9:16). armar-reel.sh los une en un video de ~15 s.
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
  <div class="script abs" style="left:0;right:0;top:520px;text-align:center;font-size:190px">Navidad</div>
  <div class="abs mayus" style="left:0;right:0;top:760px;text-align:center;font-size:66px;font-weight:700;letter-spacing:.12em">La 2da prenda</div>
  ${oferta({ top: 850, tam: 260 })}
  <div class="abs" style="left:0;right:0;top:1120px;text-align:center;font-size:40px;font-weight:500">${PROMO.fechas}</div>
  <div class="abs" style="left:290px;right:290px;top:1230px;text-align:center;background:var(--magenta);color:#fff;border-radius:999px;padding:22px 0;font-size:44px;font-weight:700">konamoda.pe</div>
  ${chispas([[150, 560, 56], [880, 540, 46, "var(--fucsia)"], [160, 980, 34], [900, 1000, 34]])}
`);

// ---- Render -------------------------------------------------------------
(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  const solo = process.argv[2]; // opcional: solo las piezas que empiezan así
  for (const p of piezas) {
    if (solo && !p.nombre.startsWith(solo)) continue;
    await pagina.setViewportSize({ width: p.w, height: p.h });
    // Se abre como archivo (no setContent) para que Chromium deje cargar
    // las fuentes y las fotos locales.
    const html = path.join(AQUI, ".pieza.html");
    fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${p.cuerpo}</body></html>`);
    await pagina.goto("file://" + html, { waitUntil: "load" });
    await pagina.evaluate(() => document.fonts.ready);
    const destino = path.join(SALIDA, p.nombre + ".png");
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    await pagina.screenshot({ path: destino });
    console.log("✓", p.nombre);
  }
  await navegador.close();
  fs.rmSync(path.join(AQUI, ".pieza.html"), { force: true });
})();
