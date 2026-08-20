import { ReadinessReport } from "@/lib/ai/context";
import { Progress } from "@/components/ui/progress";
import { ReadinessBadge } from "@/components/shared/badges";

export function ReadinessMeter({ report, compact = false }: { report: ReadinessReport; compact?: boolean }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-ink-muted">Context readiness</span>
        <ReadinessBadge level={report.level} />
      </div>
      <Progress value={report.score} />
      {!compact && (
        <p className="text-xs text-ink-muted">
          {report.filledSections}/{report.totalSections} knowledge base sections filled - score {report.score}/100
        </p>
      )}
    </div>
  );
}
