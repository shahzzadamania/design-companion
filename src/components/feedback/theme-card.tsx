"use client";

import { FeedbackTheme } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SeverityBadge } from "@/components/shared/badges";
import { Quote } from "lucide-react";

export function ThemeCard({ theme, rank }: { theme: FeedbackTheme; rank?: number }) {
  const confidenceVariant = theme.confidence === "high" ? "emerald" : theme.confidence === "medium" ? "amber" : "neutral";
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-2 space-y-0">
        <div className="flex items-start gap-2">
          {rank !== undefined && (
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-ink">
              {rank}
            </span>
          )}
          <div>
            <CardTitle>{theme.title}</CardTitle>
            <p className="text-sm text-ink-muted">{theme.description}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <SeverityBadge severity={theme.severity} />
          <span className="text-xs text-ink-muted">Priority {theme.priorityScore}</span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{theme.frequency} reports</Badge>
          <Badge variant={confidenceVariant}>{theme.confidence} confidence</Badge>
          {theme.affectedJourneys.map((j) => (
            <Badge key={j} variant="blue">
              {j}
            </Badge>
          ))}
        </div>

        {theme.quotes.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium text-ink-muted">Participant quotes</p>
            {theme.quotes.map((q, i) => (
              <div key={i} className="flex items-start gap-1.5 rounded-lg bg-surface p-2 text-sm text-ink-faint">
                <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" />
                <span>{q}</span>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-ink-muted">Evidence (observed)</p>
            <ul className="list-disc space-y-0.5 pl-4 text-xs text-ink-muted">
              {theme.evidence.slice(0, 3).map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-muted">Interpretation</p>
            <ul className="list-disc space-y-0.5 pl-4 text-xs text-ink-muted">
              {theme.interpretation.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-ink-muted">Root-cause hypotheses</p>
            <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
              {theme.rootCauseHypotheses.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-muted">Recommended design actions</p>
            <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
              {theme.recommendedActions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
