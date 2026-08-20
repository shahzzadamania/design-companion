import type { ReactNode } from "react";
import { AlertTriangle, Inbox, LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-panel border border-dashed border-line-light bg-surface/60 px-6 py-10 text-center",
        className
      )}
    >
      <Icon className="h-8 w-8 text-ink-muted" aria-hidden="true" />
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && <p className="max-w-sm text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = "Something specific went wrong", description, action }: { title?: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-panel border border-negative/30 bg-negative/10 px-6 py-8 text-center" role="alert">
      <AlertTriangle className="h-6 w-6 text-negative" aria-hidden="true" />
      <p className="text-sm font-semibold text-negative">{title}</p>
      <p className="max-w-sm text-sm text-ink-muted">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function LoadingSkeletonBlock({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-busy="true" aria-label="Loading">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn("h-4", i === lines - 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}

export function ResponseLoadingCard() {
  return (
    <div className="space-y-3 rounded-card bg-surface p-4" aria-busy="true" aria-live="polite">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
        <Skeleton className="h-6 w-6 rounded-full" />
        Thinking this through...
      </div>
      <LoadingSkeletonBlock lines={3} />
    </div>
  );
}
