"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProject, useHydrated } from "@/lib/hooks";
import { WorkspaceView } from "@/components/workspace/workspace-view";
import { ProjectTopNav } from "@/components/shared/project-top-nav";
import { LoadingSkeletonBlock } from "@/components/shared/states";

export default function WorkspacePage() {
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
      <div className="mx-auto max-w-3xl px-6 py-16">
        <LoadingSkeletonBlock lines={8} />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <ProjectTopNav project={project} />
      <div className="flex flex-1 overflow-hidden">
        <WorkspaceView project={project} />
      </div>
    </div>
  );
}
