/** Domain types shared across the app. Mirror the Postgres schema. */

export type ContactType = "lead" | "customer";

export const DEAL_STAGES = [
  "lead",
  "qualified",
  "proposal",
  "negotiation",
  "won",
  "lost",
] as const;

export type DealStage = (typeof DEAL_STAGES)[number];

export const STAGE_LABELS: Record<DealStage, string> = {
  lead: "Lead",
  qualified: "Qualificado",
  proposal: "Proposta",
  negotiation: "Negociação",
  won: "Ganho",
  lost: "Perdido",
};

export interface Contact {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  type: ContactType;
  created_at: string;
}

export interface Deal {
  id: string;
  user_id: string;
  contact_id: string | null;
  title: string;
  value: number;
  stage: DealStage;
  created_at: string;
  updated_at: string;
}

/** Deal joined with its contact (as returned by the pipeline query). */
export interface DealWithContact extends Deal {
  contact: Pick<Contact, "id" | "name" | "company"> | null;
}
