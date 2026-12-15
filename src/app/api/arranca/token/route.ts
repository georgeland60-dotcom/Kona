import { canjearCodigo, llaveValida, quitarAcceso } from "@/lib/arranca";

export const dynamic = "force-dynamic";

// Arranca cambia el código de un solo uso por su llave de lectura.
export async function POST(req: Request) {
  let codigo = "";
  try {
    codigo = String(((await req.json()) as { codigo?: unknown }).codigo ?? "");
  } catch {
    // cuerpo inválido: se trata como código vacío
  }
  const llave = await canjearCodigo(codigo.slice(0, 100));
  if (!llave) return Response.json({ error: "codigo_invalido" }, { status: 400 });
  return Response.json({ token: llave, tienda: "Kona Moda", moneda: "PEN" }, { headers: { "Cache-Control": "no-store" } });
}

// Arranca avisa que la dueña quitó la conexión desde allá.
export async function DELETE(req: Request) {
  if (!(await llaveValida(req.headers.get("authorization")))) return Response.json({ error: "no_autorizado" }, { status: 401 });
  await quitarAcceso();
  return Response.json({ ok: true });
}
