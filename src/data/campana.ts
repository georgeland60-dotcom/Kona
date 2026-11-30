import type { DiscountRule } from "@/lib/types";

// =============================================================
//  CAMPAÑA DE PORTADA
//  Un banner de campaña (Black Friday, Cyber, Día de la Madre...)
//  que reemplaza a la portada normal mientras dura.
//
//  Por qué está atado a los descuentos: estos banners llevan el
//  porcentaje DIBUJADO en la imagen. Una imagen no se apaga sola, y ya
//  pasó una vez: un "40% OFF" se quedó en la portada sin ningún
//  descuento detrás. Por eso cada campaña dice qué tiene que estar
//  vigente para mostrarse; en cuanto el descuento termina (por fecha o
//  porque alguien lo apaga), la portada vuelve sola a la normal.
//
//  Para una campaña nueva: imágenes en public/campanas/, una entrada
//  aquí y su condición. Para quitarla: campana = null.
// =============================================================

export type ImagenCampana = { src: string; ancho: number; alto: number };

// Un grupo del orden de la tienda: por producto (slug) o por categoría.
export type GrupoOrden = { slugs?: string[]; categorias?: string[] };

export type Campana = {
  nombre: string;
  // Lo que dice la cinta de cada producto: "50% OFF ♡ Cyber Week".
  lema: string;
  // Color de esa cinta: el de la cinta del arte de la campaña.
  colorCinta: string;
  // Qué sale primero en la tienda mientras dura, grupo por grupo. Lo que
  // no esté en ningún grupo va después, en su orden de siempre.
  orden: GrupoOrden[];
  escritorio: ImagenCampana;
  celular: ImagenCampana;
  // TODO el texto que lleva la imagen dibujado: para quien no la ve
  // (lector de pantalla, imagen que no carga) es el único anuncio.
  alt: string;
  href: string;
  // ¿Está vigente lo que la imagen promete?
  vigente: (reglas: DiscountRule[]) => boolean;
};

// Una regla de % que vale para toda la tienda (con o sin excepciones).
function esDeTodaLaTienda(r: DiscountRule): boolean {
  return r.filtro ? r.filtro.todos === true : r.scope === "all";
}

// Que baje el precio en la vitrina: ni un 2x1 ni un descuento del total
// cuentan como "50% OFF en toda la web".
function esDirecto(r: DiscountRule): boolean {
  return (r.tipo ?? "simple") === "simple" && r.kind === "percent";
}

// Un precio final ("blazers a S/ 99") sobre una parte de la tienda.
function esPrecioEspecial(r: DiscountRule): boolean {
  return (r.tipo ?? "simple") === "simple" && r.kind === "precio_fijo" && !esDeTodaLaTienda(r);
}

// Historial: Black Friday 2026 (27-29 nov) fue 50% en toda la web y 35%
// en blazers y ropa de baño entera, con cinta azul (#31385f).
export const campana: Campana | null = {
  nombre: "Cyber Week 2026",
  lema: "Cyber Week",
  // El magenta de la cinta del arte (muestreado de la imagen).
  colorCinta: "#ae005f",
  // Primero lo que sale en las fotos del banner, luego los blazers y la
  // ropa de baño entera (los dos "special price"), y después todo lo demás.
  orden: [
    {
      slugs: [
        "vestido-flowers-celeste", // foto 1: vestido celeste de flores
        "set-majo-celeste", // foto 2: el set celeste de rib
        "blazer-celeste", // foto 3
      ],
    },
    { categorias: ["blazers"] },
    {
      slugs: [
        "ropa-de-bano-bali-azul",
        "ropa-de-bano-bali-negra",
        "ropa-de-bano-bali-verde",
        "ropa-de-bano-bali-roja",
      ],
    },
  ],
  escritorio: {
    src: "/campanas/cyber-week-escritorio.webp",
    ancho: 1920,
    alto: 940,
  },
  celular: {
    src: "/campanas/cyber-week-celular.webp",
    ancho: 1080,
    alto: 1350,
  },
  alt:
    "Cyber Week en Kona: hasta 50% de descuento en toda la web, " +
    "blazers a S/ 99 y ropa de baño entera a S/ 199. Comprar ahora.",
  href: "/tienda",
  // El arte promete el 50% en toda la web y los precios especiales, así
  // que exige las dos cosas. En cuanto las reglas vencen, se apaga solo.
  vigente: (reglas) =>
    reglas.some((r) => esDirecto(r) && esDeTodaLaTienda(r) && r.value >= 50) &&
    reglas.some(esPrecioEspecial),
};

// Ordena una lista según la campaña: estable (dentro de un grupo de
// categoría y en "el resto" se respeta el orden que ya traía), y en un
// grupo de slugs, el orden en que están escritos.
export function ordenarPorCampana<T extends { slug: string; category: string }>(
  productos: T[],
  c: Campana
): T[] {
  const rango = (p: T): [number, number] => {
    for (const [g, grupo] of c.orden.entries()) {
      const i = grupo.slugs?.indexOf(p.slug) ?? -1;
      if (i >= 0) return [g, i];
      if (grupo.categorias?.includes(p.category)) return [g, 0];
    }
    return [c.orden.length, 0];
  };
  return productos
    .map((p, i) => ({ p, i, r: rango(p) }))
    .sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.i - b.i)
    .map((x) => x.p);
}
