"use client";

import { FeedbackSynthesisResult } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeCard } from "@/components/feedback/theme-card";
import { ActionPlanCard } from "@/components/feedback/action-plan-card";
import { Badge } from "@/components/ui/badge";

export function FeedbackSynthesisView({ result }: { result: FeedbackSynthesisResult }) {
  return (
    <div className="flex flex-col gap-4">
      <Card className="border-warning/30 bg-warning/10">
        <CardContent className="flex items-center gap-2 pt-4 text-xs text-warning">
          <Badge variant="amber">Synthetic demo data</Badge>
          These findings come from fictional usability sessions created for this prototype — not real users or real research.
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Executive summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-ink-faint">{result.executiveSummary}</p>
          <p className="mt-2 text-xs text-ink-muted">
            Analyzed {result.totalRecordsAnalyzed} records - weighting: severity x{result.weighting.severity}, frequency x
            {result.weighting.frequency}, strategic importance x{result.weighting.strategic}
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-ink">Prioritized themes ({result.themes.length})</p>
        {result.themes.map((t, i) => (
          <ThemeCard key={t.id} theme={t} rank={i + 1} />
        ))}
      </div>

      <ActionPlanCard themes={result.themes} />

      <Card>
        <CardHeader>
          <CardTitle>Stakeholder-ready summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-ink-faint">{result.stakeholderSummary}</p>
        </CardContent>
      </Card>

      {result.openQuestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Open questions and suggested follow-up research</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
              {result.openQuestions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
