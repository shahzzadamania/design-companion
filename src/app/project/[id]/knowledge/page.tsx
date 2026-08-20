"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProject, useHydrated } from "@/lib/hooks";
import { ProjectTopNav } from "@/components/shared/project-top-nav";
import { KnowledgeBaseView } from "@/components/knowledge/knowledge-base-view";
import { LoadingSkeletonBlock } from "@/components/shared/states";

export default function KnowledgePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const hydrated = useHydrated();
  const project = useProject(params.id);

  useEffect(() => {
    if (hydrated && !project) {
      router.replace("/");
    }
  }, [hydrated, project, router]);

  if (!hydrated || !project) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <LoadingSkeletonBlock lines={8} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <ProjectTopNav project={project} />
      <KnowledgeBaseView project={project} />
    </div>
  );
}
