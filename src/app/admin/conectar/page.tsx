import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";
import { retornoValido } from "@/lib/arranca";
import { permitirArranca } from "@/app/admin/arranca-actions";

export const metadata = { title: "Conectar Arranca · Panel Kona" };
export const dynamic = "force-dynamic";

// Pantalla de permiso, como la de "Conectar con Meta": Arranca manda
// aquí a la dueña y ella decide si le deja leer las ventas.
export default async function ConectarPage({
  searchParams,
}: {
  searchParams: Promise<{ retorno?: string; estado?: string }>;
}) {
  const { retorno, estado = "" } = await searchParams;
  const aqui = `/admin/conectar?${new URLSearchParams({ retorno: retorno ?? "", estado })}`;
  if (!(await isLoggedIn())) redirect(`/admin/login?siguiente=${encodeURIComponent(aqui)}`);

  const destino = retornoValido(retorno);

  return (
    <div className="min-h-screen flex items-center justify-center bg-soft px-4">
      <div className="w-full max-w-md bg-background border border-line rounded-2xl shadow-sm p-8">
        <div className="text-center mb-6">
          <h1 className="font-script text-5xl text-accent">Kona</h1>
          <p className="text-sm text-muted mt-1">Panel de administración</p>
        </div>

        {!destino ? (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-3">
            Este enlace no viene de Arranca, así que no se puede dar permiso
            desde aquí. Vuelve a pulsar &quot;Conectar&quot; en Arranca.
          </p>
        ) : (
          <>
            <h2 className="text-lg font-semibold mb-2">
              Arranca quiere leer las ventas de la tienda
            </h2>
            <p className="text-sm text-muted mb-3">Podrá ver, de cada pedido:</p>
            <ul className="text-sm space-y-1 mb-3 list-disc pl-5">
              <li>fecha, monto y estado (pagado, pendiente, cancelado)</li>
              <li>cómo se pagó</li>
              <li>qué prendas se vendieron y a qué precio</li>
            </ul>
            <p className="text-sm mb-1 font-medium">No podrá:</p>
            <ul className="text-sm space-y-1 mb-5 list-disc pl-5 text-muted">
              <li>ver nombres, correos, teléfonos ni direcciones de las clientas</li>
              <li>cambiar productos, precios, stock ni pedidos</li>
            </ul>
            <p className="text-xs text-muted mb-5">
              Puedes quitar el acceso cuando quieras en el panel, sección
              Arranca.
            </p>
            <form action={permitirArranca} className="flex gap-3">
              <input type="hidden" name="retorno" value={destino} />
              <input type="hidden" name="estado" value={estado} />
              <a
                href={`${destino}?${new URLSearchParams({ error: "cancelado", estado })}`}
                className="flex-1 text-center border border-line py-2.5 rounded-lg text-sm hover:bg-soft transition"
              >
                Cancelar
              </a>
              <button
                type="submit"
                className="flex-1 bg-accent text-white py-2.5 rounded-lg font-medium hover:bg-accent-dark transition"
              >
                Permitir
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
