"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";

type Action = (
  prev: unknown,
  formData: FormData
) => Promise<{ error: string } | undefined>;

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-brand px-4 py-2.5 font-medium text-white transition hover:bg-brand-dark disabled:opacity-60"
    >
      {pending ? "Aguarde..." : label}
    </button>
  );
}

export function AuthForm({
  mode,
  action,
}: {
  mode: "login" | "register";
  action: Action;
}) {
  const [state, formAction] = useFormState(action, undefined);
  const isLogin = mode === "login";

  return (
    <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">
        {isLogin ? "Entrar" : "Criar conta"}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {isLogin
          ? "Acesse seu pipeline de vendas."
          : "Comece a organizar seus contatos e negócios."}
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            placeholder="voce@email.com"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Senha
          </label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={isLogin ? "current-password" : "new-password"}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            placeholder="••••••••"
          />
        </div>

        {state?.error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {state.error}
          </p>
        )}

        <SubmitButton label={isLogin ? "Entrar" : "Criar conta"} />
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        {isLogin ? (
          <>
            Não tem conta?{" "}
            <Link href="/register" className="font-medium text-brand">
              Cadastre-se
            </Link>
          </>
        ) : (
          <>
            Já tem conta?{" "}
            <Link href="/login" className="font-medium text-brand">
              Entrar
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
