"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProject, useHydrated } from "@/lib/hooks";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { LoadingSkeletonBlock } from "@/components/shared/states";

export default function OnboardingPage() {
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
      <div className="mx-auto max-w-2xl px-6 py-16">
        <LoadingSkeletonBlock lines={6} />
      </div>
    );
  }

  return <OnboardingWizard projectId={project.id} initialBrief={project.brief} />;
}
