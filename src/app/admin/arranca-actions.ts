"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isLoggedIn } from "@/lib/auth";
import { crearCodigo, quitarAcceso, retornoValido } from "@/lib/arranca";

// La dueña pulsó "Permitir": vuelve a Arranca con un código de un solo uso.
export async function permitirArranca(formData: FormData) {
  if (!(await isLoggedIn())) redirect("/admin/login");
  const retorno = retornoValido(String(formData.get("retorno") || ""));
  const estado = String(formData.get("estado") || "").slice(0, 2000);
  if (!retorno) redirect("/admin/arranca");
  const codigo = await crearCodigo();
  const q = new URLSearchParams(codigo ? { codigo, estado } : { error: "sin-base", estado });
  redirect(`${retorno}?${q}`);
}

export async function quitarArranca() {
  if (!(await isLoggedIn())) redirect("/admin/login");
  await quitarAcceso();
  revalidatePath("/admin/arranca");
}
