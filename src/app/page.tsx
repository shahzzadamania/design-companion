"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PrivacyNotice } from "@/components/shared/privacy-notice";
import { EmptyState } from "@/components/shared/states";
import { ReadinessMeter } from "@/components/shared/readiness-meter";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { assessReadiness } from "@/lib/ai/context";
import { formatDate, timeAgo } from "@/lib/utils";
import { Project } from "@/lib/types";

export default function DashboardPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const projects = useStore((s) => s.projects);
  const ensureDemoProject = useStore((s) => s.ensureDemoProject);
  const createProject = useStore((s) => s.createProject);
  const deleteProject = useStore((s) => s.deleteProject);
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);

  const projectList = Object.values(projects).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

  function openDemo() {
    const id = ensureDemoProject();
    router.push(`/project/${id}/check-in`);
  }

  function newProject() {
    const id = createProject();
    router.push(`/project/${id}/onboarding`);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#f4f7f5]">
            <Image src="/logo-mark.png" alt="" width={28} height={28} className="h-full w-full object-cover" />
          </span>
          <span className="text-sm font-semibold uppercase tracking-wide text-accent">Design Companion</span>
        </div>
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Your design and product AI workspace</h1>
        <p className="max-w-2xl text-sm text-ink-muted sm:text-base">
          Brainstorm layouts, write UI copy, synthesize usability feedback, and keep a living project knowledge base —
          all grounded in the context your team provides.
        </p>
      </header>

      <main id="main-content" className="flex flex-col gap-8">
        <PrivacyNotice />

        <section className="grid gap-4 sm:grid-cols-2">
          <Card className="border-accent/30 bg-accent/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-accent">
                <Compass className="h-4 w-4" /> Use demo project
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-sm text-ink-muted">
                Explore Design Companion instantly with <strong>Mesa Market</strong>, a fictional local-food marketplace
                with a full brief, knowledge base, and 30 synthetic usability feedback records already loaded.
              </p>
              <Button onClick={openDemo} variant="primary" className="w-fit">
                Open Mesa Market demo
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Start a new project
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-sm text-ink-muted">
                Set up a new project with a guided onboarding wizard covering audience, goals, constraints, and brand
                voice — or skip ahead and load sample content.
              </p>
              <Button onClick={newProject} variant="outline" className="w-fit">
                Create new project
              </Button>
            </CardContent>
          </Card>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">Your local projects</h2>
          {!hydrated ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="h-32 animate-pulse rounded-xl bg-surface-3" />
              <div className="h-32 animate-pulse rounded-xl bg-surface-3" />
            </div>
          ) : projectList.length === 0 ? (
            <EmptyState
              title="No projects yet"
              description="Projects are stored locally in this browser. Open the demo project or create a new one to get started."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {projectList.map((project) => {
                const readiness = assessReadiness(project.knowledgeBase);
                return (
                  <Card key={project.id} className="flex flex-col justify-between">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="flex items-center gap-2">
                          {project.brief.projectName || "Untitled project"}
                          {project.isDemo && <Badge variant="purple">Demo</Badge>}
                        </CardTitle>
                        <button
                          type="button"
                          aria-label={`Delete ${project.brief.projectName || "project"}`}
                          onClick={() => setPendingDelete(project)}
                          className="rounded-md p-1.5 text-ink-muted hover:bg-negative/12 hover:text-negative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-negative"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-ink-muted">
                        Updated {timeAgo(project.updatedAt)} - created {formatDate(project.createdAt)}
                      </p>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                      <p className="line-clamp-2 text-sm text-ink-muted">
                        {project.brief.productOrFeature || "No product description yet."}
                      </p>
                      <ReadinessMeter report={readiness} compact />
                      <div className="flex gap-2">
                        <Button asChild size="sm" variant="secondary">
                          <Link href={`/project/${project.id}/check-in`}>Continue</Link>
                        </Button>
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/project/${project.id}/onboarding`}>Edit setup</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-auto pt-6 text-center text-xs text-ink-muted">
        All data is stored locally in this browser for prototype purposes only. See{" "}
        <Link href={projectList[0] ? `/project/${projectList[0].id}/settings` : "/"} className="underline">
          Settings
        </Link>{" "}
        in any project to export or reset data.
      </footer>

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete this project?"
        description={`"${pendingDelete?.brief.projectName || "This project"}" and all of its local data (chat history, saved outputs, feedback records) will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete project"
        onConfirm={() => pendingDelete && deleteProject(pendingDelete.id)}
      />
    </div>
  );
}
