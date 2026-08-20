"use client";

import { FeedbackRecord, SEVERITY_LEVELS, Severity } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STATUS_COLOR: Record<Severity, string> = {
  low: "#0ca30c",
  medium: "#fab219",
  high: "#ec835a",
  critical: "#d03b3b",
};

const STATUS_LABEL: Record<Severity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export function SeverityChart({ records }: { records: FeedbackRecord[] }) {
  const counts = SEVERITY_LEVELS.map((level) => ({
    level,
    count: records.filter((r) => r.severity === level).length,
  }));
  const max = Math.max(1, ...counts.map((c) => c.count));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Frequency by severity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3" role="img" aria-label="Bar chart of feedback record count by severity level">
          {counts.map(({ level, count }) => (
            <div key={level} className="flex items-center gap-3">
              <span className="w-16 shrink-0 text-xs font-medium text-ink-muted">{STATUS_LABEL[level]}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(count / max) * 100}%`, backgroundColor: STATUS_COLOR[level] }}
                />
              </div>
              <span className="w-6 shrink-0 text-right text-xs font-medium text-ink-faint">{count}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
