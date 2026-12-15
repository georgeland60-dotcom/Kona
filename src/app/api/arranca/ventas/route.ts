import { llaveValida, ventasParaArranca } from "@/lib/arranca";

export const dynamic = "force-dynamic";

// Solo lectura y sin datos de las clientas (ver src/lib/arranca.ts).
export async function GET(req: Request) {
  if (!(await llaveValida(req.headers.get("authorization")))) return Response.json({ error: "no_autorizado" }, { status: 401 });
  const n = Number(new URL(req.url).searchParams.get("dias"));
  const dias = Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), 90) : 31;
  return Response.json(
    { tienda: "Kona Moda", moneda: "PEN", ventas: await ventasParaArranca(dias) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
