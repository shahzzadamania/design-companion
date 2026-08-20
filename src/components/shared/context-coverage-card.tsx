"use client";

import Link from "next/link";
import { Compass, FilePlus2 } from "lucide-react";
import { ReadinessReport } from "@/lib/ai/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ReadinessBadge } from "@/components/shared/badges";

/**
 * Shown whenever project context is incomplete or uncertain enough that it's
 * worth telling the user, in one place: what the AI is working with, what's
 * missing, what it's assuming as a result, and the fastest way to close the
 * gap. Deliberately hidden once a project reaches "Ready" - it exists to
 * prompt action, not to restate a clean bill of health.
 */
export function ContextCoverageCard({
  readiness,
  projectId,
  assumptions = [],
}: {
  readiness: ReadinessReport;
  projectId: string;
  assumptions?: string[];
}) {
  if (readiness.level === "ready") return null;

  const topGaps = readiness.gaps.slice(0, 3);
  const topQuestion = readiness.improvementSuggestions[0];

  return (
    <Card className="border-warning/30 bg-warning/[0.06]">
      <CardHeader className="flex-row items-start justify-between gap-2 space-y-0">
        <CardTitle>Context coverage</CardTitle>
        <ReadinessBadge level={readiness.level} />
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-xs text-ink-muted">
          {readiness.filledSections}/{readiness.totalSections} knowledge base sections filled - score{" "}
          {readiness.score}/100. This response is grounded in what&apos;s there, but a few gaps limit how sharp it can
          get.
        </p>

        {topGaps.length > 0 && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">What&apos;s missing</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
              {topGaps.map((g) => (
                <li key={g.section}>
                  <span className="font-medium text-ink">{g.label}:</span> {g.reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        {assumptions.length > 0 && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Assumptions made instead</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
              {assumptions.slice(0, 2).map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        )}

        {topQuestion && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Would help most right now</p>
            <p className="text-sm text-ink-faint">{topQuestion}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <Button asChild size="sm" variant="secondary">
            <Link href={`/project/${projectId}/knowledge`}>
              <Compass className="h-3.5 w-3.5" /> Update project context
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/project/${projectId}/knowledge`}>
              <FilePlus2 className="h-3.5 w-3.5" /> Attach a reference
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
