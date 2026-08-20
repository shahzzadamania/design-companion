"use client";

import { useStore } from "./store";

export function useHydrated(): boolean {
  return useStore((s) => s.hasHydrated);
}

export function useProject(id: string | undefined) {
  return useStore((s) => (id ? s.projects[id] : undefined));
}
