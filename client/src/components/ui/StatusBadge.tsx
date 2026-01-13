import { cn } from "@/lib/utils";

type StatusType = "open" | "in_progress" | "resolved" | "closed";
type PriorityType = "low" | "medium" | "high" | "critical";

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

interface PriorityBadgeProps {
  priority: PriorityType;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const styles = {
    open: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800",
    in_progress: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800",
    resolved: "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800",
    closed: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  };

  const labels = {
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved",
    closed: "Closed",
  };

  return (
    <span className={cn("status-badge", styles[status], className)}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
      {labels[status]}
    </span>
  );
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const styles = {
    low: "text-slate-600 bg-slate-100 border-slate-200",
    medium: "text-blue-600 bg-blue-100 border-blue-200",
    high: "text-orange-600 bg-orange-100 border-orange-200",
    critical: "text-red-600 bg-red-100 border-red-200 animate-pulse",
  };

  return (
    <span className={cn("text-xs font-semibold px-2 py-0.5 rounded border uppercase tracking-wider", styles[priority], className)}>
      {priority}
    </span>
  );
}
