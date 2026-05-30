"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
  type DraggableAttributes,
  type DraggableSyntheticListeners,
} from "@dnd-kit/core";
import { Trash2 } from "lucide-react";
import { moveDeal, deleteDeal } from "@/app/(app)/pipeline/actions";
import { DEAL_STAGES, STAGE_LABELS, type DealStage, type DealWithContact } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

export function PipelineBoard({ initialDeals }: { initialDeals: DealWithContact[] }) {
  const [deals, setDeals] = useState(initialDeals);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function onDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;

    const dealId = String(active.id);
    const newStage = over.id as DealStage;
    const deal = deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === newStage) return;

    // Optimistic update, then persist.
    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, stage: newStage } : d))
    );
    moveDeal(dealId, newStage);
  }

  function onDelete(id: string) {
    if (!confirm("Excluir este negócio?")) return;
    setDeals((prev) => prev.filter((d) => d.id !== id));
    deleteDeal(id);
  }

  const activeDeal = deals.find((d) => d.id === activeId) ?? null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {DEAL_STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage);
          const total = stageDeals.reduce((sum, d) => sum + Number(d.value), 0);
          return (
            <Column
              key={stage}
              stage={stage}
              count={stageDeals.length}
              total={total}
            >
              {stageDeals.map((d) => (
                <DealCard key={d.id} deal={d} onDelete={onDelete} />
              ))}
            </Column>
          );
        })}
      </div>

      <DragOverlay>
        {activeDeal ? <DealCardView deal={activeDeal} dragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}

function Column({
  stage,
  count,
  total,
  children,
}: {
  stage: DealStage;
  count: number;
  total: number;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <div className="flex w-72 flex-shrink-0 flex-col">
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold text-slate-700">
          {STAGE_LABELS[stage]}{" "}
          <span className="text-slate-400">({count})</span>
        </h3>
        <span className="text-xs text-slate-400">{formatCurrency(total)}</span>
      </div>
      <div
        ref={setNodeRef}
        className={`scrollbar-thin flex min-h-[60vh] flex-col gap-2 rounded-xl border p-2 transition ${
          isOver ? "border-brand bg-brand-light" : "border-slate-200 bg-slate-100/60"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function DealCard({
  deal,
  onDelete,
}: {
  deal: DealWithContact;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: deal.id });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? "opacity-30" : ""}
    >
      <DealCardView deal={deal} onDelete={onDelete} listeners={listeners} attributes={attributes} />
    </div>
  );
}

function DealCardView({
  deal,
  onDelete,
  listeners,
  attributes,
  dragging,
}: {
  deal: DealWithContact;
  onDelete?: (id: string) => void;
  listeners?: DraggableSyntheticListeners;
  attributes?: DraggableAttributes;
  dragging?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white p-3 shadow-sm ${
        dragging ? "rotate-2 shadow-lg" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          {...listeners}
          {...attributes}
          className="flex-1 cursor-grab text-sm font-medium text-slate-800"
        >
          {deal.title}
        </p>
        {onDelete && (
          <button
            onClick={() => onDelete(deal.id)}
            className="text-slate-300 transition hover:text-red-500"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
      <p className="mt-1 text-sm font-semibold text-brand-dark">
        {formatCurrency(Number(deal.value))}
      </p>
      {deal.contact && (
        <p className="mt-1 truncate text-xs text-slate-400">
          {deal.contact.name}
          {deal.contact.company ? ` · ${deal.contact.company}` : ""}
        </p>
      )}
    </div>
  );
}
