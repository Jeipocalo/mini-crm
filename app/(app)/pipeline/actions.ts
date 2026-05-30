"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { DEAL_STAGES, type DealStage } from "@/lib/types";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  return { supabase, user };
}

export async function createDeal(_prev: unknown, formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  const value = Number(formData.get("value") ?? 0);
  const contactId = String(formData.get("contact_id") ?? "");
  const stage = String(formData.get("stage") ?? "lead") as DealStage;

  if (!title) return { error: "Título é obrigatório." };
  if (!DEAL_STAGES.includes(stage)) return { error: "Estágio inválido." };

  const { error } = await supabase.from("deals").insert({
    user_id: user.id,
    title,
    value: Number.isFinite(value) ? value : 0,
    contact_id: contactId || null,
    stage,
  });

  if (error) return { error: error.message };
  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function moveDeal(id: string, stage: DealStage) {
  const { supabase } = await requireUser();
  if (!DEAL_STAGES.includes(stage)) return { error: "Estágio inválido." };

  const { error } = await supabase.from("deals").update({ stage }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteDeal(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("deals").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  return { success: true };
}
