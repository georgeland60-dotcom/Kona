import type { Product } from "@/lib/types";

// Lo que dice la cinta de oferta de una prenda: el % de la regla que se
// le aplica ("50% OFF") o, si esa regla es un precio final ("blazers a
// S/ 99"), "Special price". Sin descuento vigente, nada.
export function etiquetaOferta(p: Product): string | undefined {
  if (p.precioEspecial) return "Special price";
  if (p.descuentoPct) return `${p.descuentoPct}% OFF`;
  return undefined;
}
