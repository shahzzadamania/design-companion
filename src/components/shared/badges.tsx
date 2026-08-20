import { CircleDashed, Lightbulb, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CONFIDENCE_LABELS, ConfidenceLevel, MODE_LABELS, AiMode, READINESS_LABELS, ReadinessLevel, Severity } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ConfidenceBadge({ confidence }: { confidence: ConfidenceLevel }) {
  if (confidence === "explicit")
    return (
      <Badge variant="emerald">
        <CheckCircle2 className="h-3 w-3" /> {CONFIDENCE_LABELS.explicit}
      </Badge>
    );
  if (confidence === "inferred")
    return (
      <Badge variant="amber">
        <Lightbulb className="h-3 w-3" /> {CONFIDENCE_LABELS.inferred}
      </Badge>
    );
  return (
    <Badge variant="red">
      <CircleDashed className="h-3 w-3" /> {CONFIDENCE_LABELS.missing}
    </Badge>
  );
}

export function ReadinessBadge({ level }: { level: ReadinessLevel }) {
  const variant = level === "ready" ? "emerald" : level === "mostly-ready" ? "amber" : "red";
  return <Badge variant={variant}>{READINESS_LABELS[level]}</Badge>;
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const map: Record<Severity, { variant: "red" | "amber" | "blue" | "neutral"; label: string }> = {
    critical: { variant: "red", label: "Critical" },
    high: { variant: "amber", label: "High" },
    medium: { variant: "blue", label: "Medium" },
    low: { variant: "neutral", label: "Low" },
  };
  const { variant, label } = map[severity];
  return <Badge variant={variant}>{label}</Badge>;
}

export function ModeBadge({ mode, className }: { mode: AiMode; className?: string }) {
  return (
    <Badge variant="purple" className={cn(className)}>
      {MODE_LABELS[mode]}
    </Badge>
  );
}

export function SourceChip({ label }: { label: string }) {
  return <Badge variant="outline">{label}</Badge>;
}

export function AiDraftLabel() {
  return (
    <span className="inline-flex w-fit shrink-0 items-center gap-1.5">
      <span className="whitespace-nowrap rounded-badge bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-ink">
        AI-generated draft
      </span>
      <span className="whitespace-nowrap text-[11px] text-ink-muted">Review before use</span>
    </span>
  );
}
