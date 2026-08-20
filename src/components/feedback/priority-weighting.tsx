"use client";

import { SynthesisWeighting } from "@/lib/ai/feedback";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function Row({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-ink-faint">{label}</span>
        <span className="text-ink-muted">x{value.toFixed(1)}</span>
      </div>
      <Slider min={0.5} max={2} step={0.1} value={[value]} onValueChange={([v]) => onChange(v)} aria-label={label} />
    </div>
  );
}

export function PriorityWeighting({ weighting, onChange }: { weighting: SynthesisWeighting; onChange: (w: SynthesisWeighting) => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Prioritization model</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="rounded-lg bg-surface p-2.5 font-mono text-xs text-ink-muted">
          Priority score = Severity x {weighting.severity.toFixed(1)} x Frequency x {weighting.frequency.toFixed(1)} x
          Strategic importance x {weighting.strategic.toFixed(1)}
        </p>
        <Row label="Severity weight" value={weighting.severity} onChange={(v) => onChange({ ...weighting, severity: v })} />
        <Row label="Frequency weight" value={weighting.frequency} onChange={(v) => onChange({ ...weighting, frequency: v })} />
        <Row label="Strategic importance weight" value={weighting.strategic} onChange={(v) => onChange({ ...weighting, strategic: v })} />
      </CardContent>
    </Card>
  );
}
