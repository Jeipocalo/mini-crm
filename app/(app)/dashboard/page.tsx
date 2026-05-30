import { TrendingUp, DollarSign, Target, Receipt } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StageBarChart, MonthlyLineChart } from "@/components/DashboardCharts";
import { formatCurrency } from "@/lib/format";
import { DEAL_STAGES, STAGE_LABELS, type Deal } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("deals").select("*");
  const deals = (data ?? []) as Deal[];

  // --- Metrics ---
  const openStages = ["lead", "qualified", "proposal", "negotiation"] as const;
  const wonDeals = deals.filter((d) => d.stage === "won");
  const lostDeals = deals.filter((d) => d.stage === "lost");
  const openDeals = deals.filter((d) =>
    (openStages as readonly string[]).includes(d.stage)
  );

  const openValue = openDeals.reduce((s, d) => s + Number(d.value), 0);
  const wonValue = wonDeals.reduce((s, d) => s + Number(d.value), 0);
  const closed = wonDeals.length + lostDeals.length;
  const conversionRate = closed > 0 ? (wonDeals.length / closed) * 100 : 0;
  const avgTicket = wonDeals.length > 0 ? wonValue / wonDeals.length : 0;

  // --- Chart: deals by stage ---
  const byStage = DEAL_STAGES.map((stage) => {
    const subset = deals.filter((d) => d.stage === stage);
    return {
      stage: STAGE_LABELS[stage],
      count: subset.length,
      value: subset.reduce((s, d) => s + Number(d.value), 0),
    };
  });

  // --- Chart: won value over the last 6 months ---
  const monthly = buildMonthlySeries(wonDeals);

  const cards = [
    {
      label: "Em negociação",
      value: formatCurrency(openValue),
      sub: `${openDeals.length} negócios abertos`,
      icon: DollarSign,
    },
    {
      label: "Total ganho",
      value: formatCurrency(wonValue),
      sub: `${wonDeals.length} negócios fechados`,
      icon: TrendingUp,
    },
    {
      label: "Taxa de conversão",
      value: `${conversionRate.toFixed(0)}%`,
      sub: `${wonDeals.length} ganhos / ${lostDeals.length} perdidos`,
      icon: Target,
    },
    {
      label: "Ticket médio",
      value: formatCurrency(avgTicket),
      sub: "Por negócio ganho",
      icon: Receipt,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Visão geral do seu funil de vendas.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{c.label}</p>
              <c.icon size={18} className="text-brand" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{c.value}</p>
            <p className="mt-1 text-xs text-slate-400">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">
            Negócios por estágio
          </h2>
          <StageBarChart data={byStage} />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">
            Evolução de ganhos (6 meses)
          </h2>
          <MonthlyLineChart data={monthly} />
        </div>
      </div>
    </div>
  );
}

function buildMonthlySeries(wonDeals: Deal[]) {
  const months: { key: string; month: string; value: number }[] = [];
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("pt-BR", { month: "short" });

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: fmt.format(d),
      value: 0,
    });
  }

  for (const deal of wonDeals) {
    const d = new Date(deal.updated_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = months.find((m) => m.key === key);
    if (bucket) bucket.value += Number(deal.value);
  }

  return months.map(({ month, value }) => ({ month, value }));
}
