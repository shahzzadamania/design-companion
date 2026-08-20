"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, BookMarked, MessageSquareText, Settings, ClipboardList, Menu } from "lucide-react";
import { useState } from "react";
import { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

function navItems(id: string) {
  return [
    { href: `/project/${id}/workspace`, label: "Workspace", icon: MessageSquareText },
    { href: `/project/${id}/knowledge`, label: "Knowledge base", icon: BookMarked },
    { href: `/project/${id}/feedback`, label: "Feedback", icon: ClipboardList },
    { href: `/project/${id}/settings`, label: "Settings", icon: Settings },
  ];
}

export function ProjectTopNav({ project }: { project: Project }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = navItems(project.id);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface-2 focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-ink"
      >
        Skip to main content
      </a>
      <div className="flex h-14 items-center gap-3 px-3 sm:px-4">
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-sm font-medium text-ink-muted hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
        <div className="h-5 w-px bg-surface-4" />
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-semibold text-ink">{project.brief.projectName || "Untitled project"}</span>
          <Badge variant="outline" className="hidden sm:inline-flex">{project.brief.stage}</Badge>
          {project.isDemo && <Badge variant="purple" className="hidden sm:inline-flex">Demo</Badge>}
        </div>

        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Project navigation">
          {items.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  active ? "bg-surface-2 text-ink" : "text-ink-muted hover:bg-surface-3 hover:text-ink"
                )}
                aria-current={active ? "page" : undefined}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="ml-auto rounded-md p-2 text-ink-muted hover:bg-surface-3 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open && (
        <nav className="border-t border-line px-3 py-2 md:hidden" aria-label="Project navigation">
          <div className="flex flex-col gap-1">
            {items.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium",
                    active ? "bg-surface-2 text-ink" : "text-ink-muted hover:bg-surface-3"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
