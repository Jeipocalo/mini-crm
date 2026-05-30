import { createClient } from "@/lib/supabase/server";
import { PipelineBoard } from "@/components/PipelineBoard";
import { NewDealDialog } from "@/components/NewDealDialog";
import type { DealWithContact } from "@/lib/types";

export default async function PipelinePage() {
  const supabase = await createClient();

  const [{ data: deals }, { data: contacts }] = await Promise.all([
    supabase
      .from("deals")
      .select("*, contact:contacts(id, name, company)")
      .order("created_at", { ascending: false }),
    supabase.from("contacts").select("id, name").order("name"),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pipeline</h1>
          <p className="text-sm text-slate-500">
            Arraste os cards para mover negócios entre estágios.
          </p>
        </div>
        <NewDealDialog contacts={contacts ?? []} />
      </div>

      <PipelineBoard initialDeals={(deals ?? []) as DealWithContact[]} />
    </div>
  );
}
