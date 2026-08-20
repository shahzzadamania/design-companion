import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-3">
        <Compass className="h-6 w-6 text-ink-muted" aria-hidden="true" />
      </div>
      <h1 className="text-lg font-semibold text-ink">Page not found</h1>
      <p className="text-sm text-ink-muted">
        This page doesn&apos;t exist, or the project it refers to may have been removed from this browser&apos;s local
        storage.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
