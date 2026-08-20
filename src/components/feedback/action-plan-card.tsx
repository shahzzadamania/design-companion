"use client";

import { CalendarClock, CalendarRange, Hourglass } from "lucide-react";
import { FeedbackTheme } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SeverityBadge } from "@/components/shared/badges";
import { Badge } from "@/components/ui/badge";

type Horizon = "now" | "next" | "later";

const HORIZON_META: Record<Horizon, { label: string; icon: typeof CalendarClock; hint: string }> = {
  now: { label: "Now", icon: CalendarClock, hint: "Highest priority - start this sprint" },
  next: { label: "Next", icon: CalendarRange, hint: "Queue for the following cycle" },
  later: { label: "Later", icon: Hourglass, hint: "Worth tracking, not yet urgent" },
};

function suggestDiscipline(actionText: string): string {
  const t = actionText.toLowerCase();
  if (/copy|label|message|wording|microcopy/.test(t)) return "UX writing";
  if (/badge|indicator|api|data|backend|technically/.test(t)) return "Engineering";
  if (/layout|page|flow|filter|navigation|structure/.test(t)) return "Product design";
  return "Product & design";
}

function bucketThemes(themes: FeedbackTheme[]): Record<Horizon, FeedbackTheme[]> {
  const sorted = [...themes].sort((a, b) => b.priorityScore - a.priorityScore);
  const nowCount = Math.max(1, Math.ceil(sorted.length * 0.25));
  const nextCount = Math.max(1, Math.ceil(sorted.length * 0.35));
  return {
    now: sorted.slice(0, nowCount),
    next: sorted.slice(nowCount, nowCount + nextCount),
    later: sorted.slice(nowCount + nextCount),
  };
}

/**
 * Turns prioritized research themes into a stakeholder-ready plan: what to
 * do now versus next versus later, who it probably belongs to, and the
 * evidence backing each call. Derived entirely from existing theme data
 * (severity, frequency, priority score, recommended actions) - no new
 * AI generation, just a different lens on the same synthesis.
 */
export function ActionPlanCard({ themes }: { themes: FeedbackTheme[] }) {
  if (themes.length === 0) return null;
  const buckets = bucketThemes(themes);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Action plan</CardTitle>
        <p className="text-xs text-ink-muted">
          Derived from the priority scores above - a starting point for planning, not a substitute for team judgment.
        </p>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-3">
        {(["now", "next", "later"] as Horizon[]).map((horizon) => {
          const meta = HORIZON_META[horizon];
          const items = buckets[horizon];
          return (
            <div key={horizon} className="flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <meta.icon className="h-4 w-4 text-accent" />
                {meta.label}
              </div>
              <p className="text-[11px] text-ink-muted">{meta.hint}</p>
              {items.length === 0 ? (
                <p className="text-xs text-ink-muted">Nothing in this horizon.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {items.map((theme) => {
                    const action = theme.recommendedActions[0] ?? theme.title;
                    return (
                      <li key={theme.id} className="flex flex-col gap-1.5 rounded-card border border-line bg-surface-2 p-2.5">
                        <p className="text-sm text-ink">{action}</p>
                        <div className="flex flex-wrap items-center gap-1">
                          <SeverityBadge severity={theme.severity} />
                          <Badge variant="outline">{suggestDiscipline(action)}</Badge>
                        </div>
                        <p className="text-[11px] text-ink-muted">
                          Priority {theme.priorityScore} - {theme.frequency} report{theme.frequency === 1 ? "" : "s"} -{" "}
                          {theme.confidence} confidence
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
