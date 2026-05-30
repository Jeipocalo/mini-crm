"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState } from "react-dom";
import { Plus, X } from "lucide-react";
import { createDeal } from "@/app/(app)/pipeline/actions";
import { DEAL_STAGES, STAGE_LABELS } from "@/lib/types";

type ContactOption = { id: string; name: string };

export function NewDealDialog({ contacts }: { contacts: ContactOption[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useFormState(createDeal, undefined);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) wasOpen.current = true;
    if (wasOpen.current && state?.success) {
      setOpen(false);
      wasOpen.current = false;
    }
  }, [state, open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
      >
        <Plus size={16} /> Novo negócio
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Novo negócio</h2>
              <button onClick={() => setOpen(false)} className="text-slate-400">
                <X size={20} />
              </button>
            </div>

            <form action={formAction} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Título *
                </label>
                <input
                  name="title"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Valor (R$)
                </label>
                <input
                  name="value"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={0}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Contato
                </label>
                <select
                  name="contact_id"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand"
                >
                  <option value="">— Nenhum —</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Estágio
                </label>
                <select
                  name="stage"
                  defaultValue="lead"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand"
                >
                  {DEAL_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {STAGE_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>

              {state?.error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {state.error}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
                >
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
