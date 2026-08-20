"use client";

import { useMemo, useState } from "react";
import { Project } from "@/lib/types";
import { EMPTY_ARRAY, useStore } from "@/lib/store";
import { DEFAULT_WEIGHTING, SynthesisWeighting, synthesizeFeedback } from "@/lib/ai/feedback";
import { PrivacyNotice } from "@/components/shared/privacy-notice";
import { FeedbackInputPanel } from "./feedback-input-panel";
import { SeverityChart } from "./severity-chart";
import { PriorityWeighting } from "./priority-weighting";
import { InsightTable } from "./insight-table";
import { FeedbackSynthesisView } from "@/components/workspace/feedback-synthesis-view";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";

export function FeedbackPageView({ project }: { project: Project }) {
  const records = useStore((s) => s.feedbackRecords[project.id] ?? EMPTY_ARRAY);
  const [weighting, setWeighting] = useState<SynthesisWeighting>(DEFAULT_WEIGHTING);

  const synthesis = useMemo(() => synthesizeFeedback(records, weighting), [records, weighting]);

  return (
    <main id="main-content" className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold text-ink">Usability feedback synthesis</h1>
          <Badge variant="outline">{records.length} records</Badge>
        </div>
        <p className="text-sm text-ink-muted">
          Turn raw usability notes into prioritized, evidence-based insights for {project.brief.projectName || "this project"}.
        </p>
      </div>

      <PrivacyNotice compact />

      <FeedbackInputPanel projectId={project.id} />

      {records.length === 0 ? (
        <EmptyState
          title="No feedback loaded yet"
          description="Load the sample dataset, upload a CSV, paste entries, or add records one at a time to get started."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <SeverityChart records={records} />
            <PriorityWeighting weighting={weighting} onChange={setWeighting} />
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold text-ink">Raw records</h2>
            <InsightTable projectId={project.id} records={records} />
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold text-ink">Synthesis</h2>
            <FeedbackSynthesisView result={synthesis} />
          </div>
        </>
      )}
    </main>
  );
}
