"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProject, useHydrated } from "@/lib/hooks";
import { CheckInPanel } from "@/components/checkin/check-in-panel";
import { LoadingSkeletonBlock } from "@/components/shared/states";

export default function CheckInPage() {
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
        <LoadingSkeletonBlock lines={6} />
      </div>
    );
  }

  return <CheckInPanel project={project} />;
}
