"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

/**
 * Route-segment error boundary. Catches rendering/runtime errors anywhere
 * below the root layout so a single broken page shows a recoverable message
 * instead of a blank white screen. All project data lives in localStorage,
 * so "start over" is always safe - nothing is lost by navigating home.
 */
export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Logged for local debugging only - no external error reporting in this prototype.
    console.error("Design Companion route error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-negative/12">
        <AlertTriangle className="h-6 w-6 text-negative" aria-hidden="true" />
      </div>
      <h1 className="text-lg font-semibold text-ink">Something went wrong on this page</h1>
      <p className="text-sm text-ink-muted">
        {error.message || "An unexpected error occurred while rendering this page."} Your project data is safe - it&apos;s
        stored locally in this browser and was not affected.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line-light bg-surface-2 px-4 py-2 text-sm font-medium text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
