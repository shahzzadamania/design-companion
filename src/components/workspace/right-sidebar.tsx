"use client";

import Link from "next/link";
import { BookMarked, ClipboardList, Settings } from "lucide-react";
import { AiMode, Project, StructuredResponse, KB_SECTION_LABELS } from "@/lib/types";
import { MODE_CONFIGS } from "@/lib/mode-config";
import { Separator } from "@/components/ui/separator";
import { ConfidenceBadge } from "@/components/shared/badges";
import { Button } from "@/components/ui/button";

export function WorkspaceRightSidebar({
  project,
  activeMode,
  latestResponse,
}: {
  project: Project;
  activeMode: AiMode;
  latestResponse?: StructuredResponse;
}) {
  const cfg = MODE_CONFIGS[activeMode];

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Active context</p>
        <div className="rounded-lg border border-line bg-surface p-3">
          <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
            <cfg.icon className="h-4 w-4 text-accent" /> {cfg.label}
          </p>
          <p className="mt-1 text-xs text-ink-muted">{cfg.description}</p>
        </div>
      </div>

      <Separator />

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Cited input sources</p>
        {!latestResponse || latestResponse.contextUsed.length === 0 ? (
          <p className="text-xs text-ink-muted">Send a message to see which knowledge base sections informed the response.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {latestResponse.contextUsed.map((c, i) => (
              <li key={i} className="flex flex-col gap-1 rounded-md border border-line bg-surface-2 p-2">
                <span className="text-xs font-medium text-ink-faint">
                  {c.section in KB_SECTION_LABELS ? KB_SECTION_LABELS[c.section as keyof typeof KB_SECTION_LABELS] : c.section}
                </span>
                <span className="text-[11px] text-ink-muted line-clamp-2">{c.label}</span>
                <ConfidenceBadge confidence={c.confidence} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <Separator />

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Assumptions in latest response</p>
        {!latestResponse || latestResponse.assumptions.length === 0 ? (
          <p className="text-xs text-ink-muted">None flagged for the latest response.</p>
        ) : (
          <ul className="list-disc space-y-1 pl-4 text-xs text-ink-muted">
            {latestResponse.assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        )}
      </div>

      <Separator />

      <div className="mt-auto flex flex-col gap-1.5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">Quick actions</p>
        <Button asChild variant="outline" size="sm" className="justify-start">
          <Link href={`/project/${project.id}/knowledge`}>
            <BookMarked className="h-3.5 w-3.5" /> Review knowledge base
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm" className="justify-start">
          <Link href={`/project/${project.id}/feedback`}>
            <ClipboardList className="h-3.5 w-3.5" /> Open feedback dataset
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm" className="justify-start">
          <Link href={`/project/${project.id}/settings`}>
            <Settings className="h-3.5 w-3.5" /> Project settings
          </Link>
        </Button>
      </div>
    </div>
  );
}
