"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { FeedbackRecord } from "@/lib/types";
import { SeverityBadge } from "@/components/shared/badges";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { EmptyState } from "@/components/shared/states";

export function InsightTable({ projectId, records }: { projectId: string; records: FeedbackRecord[] }) {
  const setFeedbackRecords = useStore((s) => s.setFeedbackRecords);
  const [taskFilter, setTaskFilter] = useState<string>("all");

  const tasks = Array.from(new Set(records.map((r) => r.task)));
  const visible = taskFilter === "all" ? records : records.filter((r) => r.task === taskFilter);

  function removeRecord(id: string) {
    setFeedbackRecords(projectId, records.filter((r) => r.id !== id));
  }

  if (records.length === 0) {
    return <EmptyState title="No feedback records yet" description="Load the sample dataset or add your own to see raw evidence here." />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter records by task">
        <button
          type="button"
          aria-pressed={taskFilter === "all"}
          onClick={() => setTaskFilter("all")}
          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${taskFilter === "all" ? "border-line-light bg-surface-2 text-ink" : "border-line text-ink-muted"}`}
        >
          All tasks ({records.length})
        </button>
        {tasks.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={taskFilter === t}
            onClick={() => setTaskFilter(t)}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${taskFilter === t ? "border-line-light bg-surface-2 text-ink" : "border-line text-ink-muted"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface-2">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">Participant</th>
              <th scope="col" className="px-3 py-2 font-medium">Segment</th>
              <th scope="col" className="px-3 py-2 font-medium">Task</th>
              <th scope="col" className="px-3 py-2 font-medium">Severity</th>
              <th scope="col" className="px-3 py-2 font-medium">Outcome</th>
              <th scope="col" className="px-3 py-2 font-medium">Quote</th>
              <th scope="col" className="px-3 py-2 font-medium sr-only">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className="border-t border-line align-top">
                <td className="px-3 py-2 font-medium text-ink">{r.participantId}</td>
                <td className="px-3 py-2 text-ink-muted">{r.segment}</td>
                <td className="px-3 py-2 text-ink-muted">{r.task}</td>
                <td className="px-3 py-2">
                  <SeverityBadge severity={r.severity} />
                </td>
                <td className="px-3 py-2">
                  <Badge variant={r.outcome === "success" ? "emerald" : r.outcome === "failure" ? "red" : "amber"}>{r.outcome}</Badge>
                </td>
                <td className="max-w-xs px-3 py-2 text-ink-muted">&ldquo;{r.quote}&rdquo;</td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    aria-label={`Remove record for ${r.participantId}`}
                    onClick={() => removeRecord(r.id)}
                    className="rounded p-1 text-ink-muted hover:bg-negative/12 hover:text-negative"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
