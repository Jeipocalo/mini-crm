"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

/** Debounced search + type filter that drives the URL query string. */
export function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(params.toString());
      if (q) next.set("q", q);
      else next.delete("q");
      next.delete("page");
      router.replace(`${pathname}?${next.toString()}`);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  function setType(type: string) {
    const next = new URLSearchParams(params.toString());
    if (type) next.set("type", type);
    else next.delete("type");
    next.delete("page");
    router.replace(`${pathname}?${next.toString()}`);
  }

  const activeType = params.get("type") ?? "";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nome, email ou empresa..."
          className="w-72 rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand"
        />
      </div>
      <select
        value={activeType}
        onChange={(e) => setType(e.target.value)}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
      >
        <option value="">Todos os tipos</option>
        <option value="lead">Leads</option>
        <option value="customer">Clientes</option>
      </select>
    </div>
  );
}
