import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="max-w-xl space-y-4">
        <span className="inline-block rounded-full bg-brand-light px-3 py-1 text-sm font-medium text-brand-dark">
          Mini-CRM
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Seu pipeline de vendas, sem planilha.
        </h1>
        <p className="text-lg text-slate-600">
          Gerencie contatos, mova negócios pelo funil no Kanban e acompanhe suas
          métricas em um dashboard — tudo em um lugar.
        </p>
      </div>
      <div className="flex gap-3">
        <Link
          href="/register"
          className="rounded-lg bg-brand px-5 py-2.5 font-medium text-white transition hover:bg-brand-dark"
        >
          Criar conta
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 transition hover:bg-white"
        >
          Entrar
        </Link>
      </div>
    </main>
  );
}
