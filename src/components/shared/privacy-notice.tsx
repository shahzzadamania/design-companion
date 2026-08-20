import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function PrivacyNotice({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/12 text-warning",
        compact ? "px-3 py-2 text-xs" : "px-4 py-3 text-sm",
        className
      )}
      role="note"
    >
      <ShieldAlert className={cn("shrink-0 text-warning", compact ? "h-3.5 w-3.5 mt-0.5" : "h-4 w-4 mt-0.5")} aria-hidden="true" />
      <p>
        <span className="font-medium">This is a prototype.</span> Use only public, dummy, synthetic, or approved
        non-confidential information. Do not upload customer data, credentials, personal data, internal strategy,
        proprietary design files, or confidential research.
      </p>
    </div>
  );
}
