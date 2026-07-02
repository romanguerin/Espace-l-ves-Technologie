import type { Deadline } from "@/types";

interface DeadlineCardProps {
  deadline: Deadline;
  compact?: boolean;
}

function formatDueDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const formatted = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (diffDays < 0) return `${formatted} (passé)`;
  if (diffDays === 0) return `${formatted} (aujourd'hui)`;
  if (diffDays === 1) return `${formatted} (demain)`;
  if (diffDays <= 7) return `${formatted} (dans ${diffDays} jours)`;
  return formatted;
}

export default function DeadlineCard({ deadline, compact }: DeadlineCardProps) {
  const isUrgent =
    new Date(deadline.dueDate).getTime() - Date.now() < 24 * 60 * 60 * 1000;

  return (
    <div
      className={`rounded-lg border p-4 ${
        isUrgent
          ? "border-amber-300 bg-amber-50"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium text-slate-900">{deadline.title}</p>
          {!compact && deadline.description && (
            <p className="mt-1 text-sm text-slate-600">{deadline.description}</p>
          )}
          <p
            className={`mt-2 text-sm ${isUrgent ? "font-medium text-amber-800" : "text-slate-500"}`}
          >
            📅 {formatDueDate(deadline.dueDate)}
          </p>
        </div>
        {deadline.source === "ical" && (
          <span className="shrink-0 text-xs text-slate-400">Calendrier</span>
        )}
      </div>
    </div>
  );
}
