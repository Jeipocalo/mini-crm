"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteContact } from "@/app/(app)/contacts/actions";

export function DeleteContactButton({ id, name }: { id: string; name: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() => {
        if (confirm(`Excluir o contato "${name}"?`)) {
          startTransition(() => {
            deleteContact(id);
          });
        }
      }}
      className="text-slate-400 transition hover:text-red-500 disabled:opacity-50"
      title="Excluir"
    >
      <Trash2 size={16} />
    </button>
  );
}
