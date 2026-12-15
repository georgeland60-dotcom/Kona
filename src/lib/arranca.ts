// =============================================================
//  ARRANCA: el gerente comercial con IA puede LEER las ventas
//
//  Funciona como "Conectar con Meta" o "Conectar con Shopify":
//   1. En Arranca la dueña pulsa "Conectar" y llega a /admin/conectar.
//   2. Aquí (con su sesión del panel) pulsa "Permitir".
//   3. La tienda la devuelve a Arranca con un código de un solo uso
//      que caduca en 5 minutos.
//   4. Arranca cambia ese código por una llave (/api/arranca/token) y
//      con ella lee /api/arranca/ventas.
//
//  Lo que sale: fecha, monto, estado, medio de pago y productos de cada
//  pedido. NUNCA nombre, correo, teléfono ni dirección de las clientas.
//  Arranca no puede cambiar nada en la tienda.
//
//  Aquí solo se guarda la HUELLA (sha256) del código y de la llave, no
//  la llave misma: quien lea la base no puede hacerse pasar por Arranca.
//  La dueña quita el acceso cuando quiera desde /admin/arranca.
// =============================================================

import crypto from "crypto";
import { readDoc, writeDoc } from "./kv";
import { getOrders } from "./orders-data";

const DOC = "arranca-acceso";
const CODIGO_MS = 5 * 60 * 1000;

type Acceso = {
  codigo?: { huella: string; vence: number };
  llave?: { huella: string; creada: string; usada?: string };
};

// Solo se devuelve el código a estas direcciones de Arranca. Sin esta
// lista, cualquiera podría armar un enlace que mande el código a su web.
const ORIGENES = [
  "https://arranca-pi.vercel.app",
  "https://arranca.ai",
  "https://www.arranca.ai",
  "https://arranca.lat",
  "https://www.arranca.lat",
];

export function retornoValido(r: string | undefined | null): string | null {
  if (!r) return null;
  try {
    const u = new URL(r);
    const extra = process.env.ARRANCA_ORIGEN?.trim();
    const permitidos = extra ? [...ORIGENES, extra] : ORIGENES;
    if (!permitidos.includes(u.origin)) return null;
    if (u.pathname !== "/api/conectar/web/callback") return null;
    return `${u.origin}${u.pathname}`;
  } catch {
    return null;
  }
}

const huella = (v: string) => crypto.createHash("sha256").update(v).digest("hex");

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

const leer = () => readDoc<Acceso>(DOC, () => ({}));

export async function estadoArranca(): Promise<{ conectado: boolean; creada?: string; usada?: string }> {
  const a = await leer();
  return { conectado: !!a.llave, creada: a.llave?.creada, usada: a.llave?.usada };
}

// Paso 3: un código nuevo reemplaza a cualquiera anterior.
export async function crearCodigo(): Promise<string | null> {
  const codigo = crypto.randomBytes(24).toString("base64url");
  const a = await leer();
  const ok = await writeDoc<Acceso>(DOC, { ...a, codigo: { huella: huella(codigo), vence: Date.now() + CODIGO_MS } });
  return ok ? codigo : null;
}

// Paso 4: el código se usa una sola vez y deja una llave nueva (la
// anterior, si había, deja de servir).
export async function canjearCodigo(codigo: string): Promise<string | null> {
  const a = await leer();
  if (!codigo || !a.codigo || a.codigo.vence < Date.now() || !igual(a.codigo.huella, huella(codigo))) return null;
  const llave = crypto.randomBytes(32).toString("base64url");
  const ok = await writeDoc<Acceso>(DOC, { llave: { huella: huella(llave), creada: new Date().toISOString() } });
  return ok ? llave : null;
}

export async function llaveValida(cabecera: string | null): Promise<boolean> {
  const llave = cabecera?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (!llave) return false;
  const a = await leer();
  if (!a.llave || !igual(a.llave.huella, huella(llave))) return false;
  // Se anota el último uso (como mucho una vez por hora, para no
  // escribir en cada lectura).
  const hora = new Date().toISOString().slice(0, 13);
  if (a.llave.usada?.slice(0, 13) !== hora) {
    await writeDoc<Acceso>(DOC, { ...a, llave: { ...a.llave, usada: new Date().toISOString() } });
  }
  return true;
}

export async function quitarAcceso(): Promise<void> {
  await writeDoc<Acceso>(DOC, {});
}

// Las ventas, sin datos de las clientas.
export async function ventasParaArranca(dias: number) {
  const desde = new Date(Date.now() - dias * 86_400_000).toISOString();
  const pedidos = await getOrders();
  return pedidos
    .filter((p) => p.createdAt >= desde)
    .map((p) => ({
      id: p.id,
      fecha: p.createdAt,
      total: p.total,
      estado: p.status,
      metodo: p.method,
      items: p.items.map((i) => ({ producto: i.name, cantidad: i.qty, precio: i.price })),
    }));
}
