import { Info } from "lucide-react";
import Link from "next/link";
import { KbGap } from "@/lib/ai/context";
import { Button } from "@/components/ui/button";

export function MissingContextAlert({ gaps, projectId }: { gaps: KbGap[]; projectId: string }) {
  if (gaps.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-announcement/30 bg-announcement/12 p-3 text-sm text-announcement">
      <div className="flex items-start gap-2">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-announcement" aria-hidden="true" />
        <div>
          <p className="font-medium">What would improve output quality</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-announcement">
            {gaps.slice(0, 3).map((g) => (
              <li key={g.section}>
                <span className="font-medium">{g.label}:</span> {g.reason}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div>
        <Button asChild size="sm" variant="outline" className="border-announcement/40 bg-surface-2">
          <Link href={`/project/${projectId}/knowledge`}>Update knowledge base</Link>
        </Button>
      </div>
    </div>
  );
}
