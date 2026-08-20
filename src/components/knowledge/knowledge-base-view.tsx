"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Project, KB_SECTION_KEYS, KB_SECTION_LABELS } from "@/lib/types";
import { assessReadiness } from "@/lib/ai/context";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReadinessMeter } from "@/components/shared/readiness-meter";
import { KbSectionEditor } from "./kb-section-editor";
import { SourceFilesPanel } from "./source-files-panel";
import { EmptyState } from "@/components/shared/states";
import { AssumptionEvidenceCard } from "@/components/shared/assumption-evidence-card";

export function KnowledgeBaseView({ project }: { project: Project }) {
  const [search, setSearch] = useState("");
  const readiness = useMemo(() => assessReadiness(project.knowledgeBase), [project.knowledgeBase]);

  const explicitBySection = KB_SECTION_KEYS.map((key) => ({
    key,
    label: KB_SECTION_LABELS[key],
    entries: (project.knowledgeBase[key] ?? []).filter((e) => e.confidence === "explicit"),
  })).filter((s) => s.entries.length > 0);

  const uncertainBySection = KB_SECTION_KEYS.map((key) => ({
    key,
    label: KB_SECTION_LABELS[key],
    entries: (project.knowledgeBase[key] ?? []).filter((e) => e.confidence === "inferred" || e.confidence === "missing"),
  })).filter((s) => s.entries.length > 0);

  return (
    <main id="main-content" className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">Project knowledge base</h1>
        <p className="text-sm text-ink-muted">
          Everything the AI uses to ground its responses for {project.brief.projectName || "this project"}.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Context readiness</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <ReadinessMeter report={readiness} />
          {readiness.contradictions.length > 0 && (
            <div>
              <p className="text-xs font-medium text-warning">Possible contradictions</p>
              <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-muted">
                {readiness.contradictions.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="editor">
        <TabsList>
          <TabsTrigger value="editor">Knowledge base</TabsTrigger>
          <TabsTrigger value="known">What the AI knows</TabsTrigger>
          <TabsTrigger value="assumptions">Assumptions it&apos;s making</TabsTrigger>
          <TabsTrigger value="next">What to provide next</TabsTrigger>
        </TabsList>

        <TabsContent value="editor" className="mt-4 flex flex-col gap-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input
              placeholder="Search knowledge base..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <SourceFilesPanel project={project} />
          {KB_SECTION_KEYS.map((key) => (
            <KbSectionEditor
              key={key}
              projectId={project.id}
              section={key}
              label={KB_SECTION_LABELS[key]}
              entries={project.knowledgeBase[key] ?? []}
              highlight={search || undefined}
            />
          ))}
        </TabsContent>

        <TabsContent value="known" className="mt-4 flex flex-col gap-4">
          {explicitBySection.length === 0 ? (
            <EmptyState title="Nothing explicit yet" description="Add project details in onboarding or the knowledge base editor." />
          ) : (
            explicitBySection.map((s) => (
              <div key={s.key} className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{s.label}</p>
                {s.entries.map((e) => (
                  <AssumptionEvidenceCard key={e.id} entry={e} section={s.key} projectId={project.id} />
                ))}
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="assumptions" className="mt-4 flex flex-col gap-4">
          {uncertainBySection.length === 0 ? (
            <EmptyState title="Nothing uncertain right now" description="Inferred assumptions and unresolved questions will show up here as the AI fills gaps." />
          ) : (
            uncertainBySection.map((s) => (
              <div key={s.key} className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{s.label}</p>
                {s.entries.map((e) => (
                  <AssumptionEvidenceCard key={e.id} entry={e} section={s.key} projectId={project.id} />
                ))}
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="next" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Missing or empty sections</CardTitle>
            </CardHeader>
            <CardContent>
              {readiness.gaps.length === 0 ? (
                <p className="text-sm text-ink-muted">No empty sections - nice work.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {readiness.gaps.map((g) => (
                    <li key={g.section} className="rounded-lg bg-surface p-2.5 text-sm">
                      <span className="font-medium text-ink">{g.label}:</span>{" "}
                      <span className="text-ink-muted">{g.reason}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>How to improve output quality</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-1 pl-4 text-sm text-ink-faint">
                {readiness.improvementSuggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
