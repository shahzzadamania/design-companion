"use client";

import { useRef } from "react";
import { AiMode } from "@/lib/types";
import { MODE_CONFIGS, MODE_ORDER } from "@/lib/mode-config";
import { cn } from "@/lib/utils";

/**
 * Shared keyboard handler for the WAI-ARIA radiogroup pattern: arrow keys
 * move focus AND selection (radios are single-select, so moving to a radio
 * selects it, matching native <input type="radio"> group behavior),
 * Home/End jump to the first/last option. Roving tabindex keeps only the
 * checked radio in the Tab order.
 */
function useRadioGroupKeyDown(onChange: (mode: AiMode) => void) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function handleKeyDown(e: React.KeyboardEvent, currentIndex: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") nextIndex = (currentIndex + 1) % MODE_ORDER.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") nextIndex = (currentIndex - 1 + MODE_ORDER.length) % MODE_ORDER.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = MODE_ORDER.length - 1;

    if (nextIndex === null) return;
    e.preventDefault();
    const nextMode = MODE_ORDER[nextIndex];
    onChange(nextMode);
    refs.current[nextMode]?.focus();
  }

  return { refs, handleKeyDown };
}

export function ModePicker({ active, onChange }: { active: AiMode; onChange: (mode: AiMode) => void }) {
  const { refs, handleKeyDown } = useRadioGroupKeyDown(onChange);

  return (
    <div className="flex flex-col gap-1" role="radiogroup" aria-label="AI mode">
      {MODE_ORDER.map((mode, index) => {
        const cfg = MODE_CONFIGS[mode];
        const isActive = mode === active;
        return (
          <button
            key={mode}
            ref={(el) => {
              refs.current[mode] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(mode)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              "flex items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              isActive ? "bg-accent/12 text-accent ring-1 ring-accent/30" : "text-ink-muted hover:bg-surface-3"
            )}
          >
            <cfg.icon className={cn("mt-0.5 h-4 w-4 shrink-0", isActive ? "text-accent" : "text-ink-muted")} />
            <span className="flex flex-col">
              <span className="text-sm font-medium">{cfg.label}</span>
              <span className="text-xs text-ink-muted">{cfg.description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
