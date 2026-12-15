import { estadoArranca } from "@/lib/arranca";
import { quitarArranca } from "@/app/admin/arranca-actions";

export const dynamic = "force-dynamic";

const fecha = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("es-PE", {
        timeZone: "America/Lima",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export default async function ArrancaPage() {
  const e = await estadoArranca();
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold mb-1">Arranca</h1>
      <p className="text-sm text-muted mb-6">
        El gerente comercial con IA. Lee las ventas (sin datos de las
        clientas) para revisar la pauta de Meta cada mañana. No puede cambiar
        nada de la tienda.
      </p>
      <div className="border border-line rounded-2xl p-6 bg-background">
        {e.conectado ? (
          <>
            <p className="font-medium mb-1">Conectado</p>
            <p className="text-sm text-muted">Desde el {fecha(e.creada)}.</p>
            <p className="text-sm text-muted mb-5">Última lectura: {fecha(e.usada)}.</p>
            <form action={quitarArranca}>
              <button className="border border-red-300 text-red-700 px-4 py-2 rounded-lg text-sm hover:bg-red-50 transition">
                Quitar acceso
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="font-medium mb-1">Sin conectar</p>
            <p className="text-sm text-muted">
              Para conectarlo, entra a Arranca → Conexiones → &quot;Web hecha a
              medida&quot;, escribe konamoda.pe y pulsa Conectar. Te traerá aquí
              para que des el permiso.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
