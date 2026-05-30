"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState } from "react-dom";
import { X } from "lucide-react";
import { createContact, updateContact } from "@/app/(app)/contacts/actions";
import type { Contact } from "@/lib/types";

export function ContactDialog({
  contact,
  trigger,
}: {
  contact?: Contact;
  trigger: (open: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const isEdit = Boolean(contact);
  const action = isEdit ? updateContact : createContact;
  const [state, formAction] = useFormState(action, undefined);
  const wasOpen = useRef(false);

  // Close on successful submit.
  useEffect(() => {
    if (open) wasOpen.current = true;
    if (wasOpen.current && state?.success) {
      setOpen(false);
      wasOpen.current = false;
    }
  }, [state, open]);

  return (
    <>
      {trigger(() => setOpen(true))}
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
              <h2 className="text-lg font-semibold text-slate-900">
                {isEdit ? "Editar contato" : "Novo contato"}
              </h2>
              <button onClick={() => setOpen(false)} className="text-slate-400">
                <X size={20} />
              </button>
            </div>

            <form action={formAction} className="space-y-3">
              {isEdit && <input type="hidden" name="id" value={contact!.id} />}
              <Field name="name" label="Nome *" defaultValue={contact?.name} required />
              <Field name="email" label="Email" type="email" defaultValue={contact?.email ?? ""} />
              <Field name="phone" label="Telefone" defaultValue={contact?.phone ?? ""} />
              <Field name="company" label="Empresa" defaultValue={contact?.company ?? ""} />
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Tipo
                </label>
                <select
                  name="type"
                  defaultValue={contact?.type ?? "lead"}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand"
                >
                  <option value="lead">Lead</option>
                  <option value="customer">Cliente</option>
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
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function Field({
  name,
  label,
  defaultValue,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
      />
    </div>
  );
}
