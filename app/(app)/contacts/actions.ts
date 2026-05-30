"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ContactType } from "@/lib/types";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  return { supabase, user };
}

function parse(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim() || null,
    phone: String(formData.get("phone") ?? "").trim() || null,
    company: String(formData.get("company") ?? "").trim() || null,
    type: (String(formData.get("type") ?? "lead") as ContactType) || "lead",
  };
}

export async function createContact(_prev: unknown, formData: FormData) {
  const { supabase, user } = await requireUser();
  const data = parse(formData);
  if (!data.name) return { error: "Nome é obrigatório." };

  const { error } = await supabase
    .from("contacts")
    .insert({ ...data, user_id: user.id });

  if (error) return { error: error.message };
  revalidatePath("/contacts");
  return { success: true };
}

export async function updateContact(_prev: unknown, formData: FormData) {
  const { supabase } = await requireUser();
  const id = String(formData.get("id") ?? "");
  const data = parse(formData);
  if (!id) return { error: "Contato inválido." };
  if (!data.name) return { error: "Nome é obrigatório." };

  const { error } = await supabase.from("contacts").update(data).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/contacts");
  return { success: true };
}

export async function deleteContact(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/contacts");
  return { success: true };
}
