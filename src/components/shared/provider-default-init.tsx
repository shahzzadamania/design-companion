"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { AppSettings } from "@/lib/types";

const SEED_FLAG_KEY = "design-companion-provider-seeded";

/**
 * Seeds the AI provider toggle from the server's AI_PROVIDER env var on a
 * visitor's very first load, so a deployment can set a default (e.g. Groq)
 * without every new visitor having to flip the Settings toggle themselves.
 * Runs once per browser - any later change the user makes in Settings sticks.
 */
export function ProviderDefaultInit() {
  useEffect(() => {
    if (localStorage.getItem(SEED_FLAG_KEY)) return;
    localStorage.setItem(SEED_FLAG_KEY, "1");

    const serverDefault = document.documentElement.dataset.defaultAiProvider as AppSettings["aiProvider"] | undefined;
    if (serverDefault && serverDefault !== "mock") {
      useStore.getState().setSettings({ aiProvider: serverDefault });
    }
  }, []);

  return null;
}
