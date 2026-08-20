"use client";

export function PromptChips({ suggestions, onPick }: { suggestions: string[]; onPick: (text: string) => void }) {
  if (suggestions.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {suggestions.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onPick(s)}
          className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-left text-xs text-ink-muted transition-colors hover:border-accent/40 hover:bg-accent/12 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {s}
        </button>
      ))}
    </div>
  );
}
