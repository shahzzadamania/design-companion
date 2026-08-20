"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { LayoutBrainstormResult, LayoutConcept } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { conceptToMarkdown } from "@/lib/ai/layout";

function TextWireframe({ blocks }: { blocks: string[] }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-ink-muted">
      {blocks.join("\n")}
    </pre>
  );
}

function ConceptCard({ concept }: { concept: LayoutConcept }) {
  const [copied, setCopied] = useState(false);

  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(conceptToMarkdown(concept));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable; no-op for prototype
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-2 space-y-0">
        <div>
          <CardTitle>{concept.name}</CardTitle>
          <p className="text-sm text-ink-muted">{concept.summary}</p>
        </div>
        <Button size="sm" variant="outline" onClick={copyMarkdown}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy as Markdown"}
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <TextWireframe blocks={concept.wireframe} />
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <Field label="Best use case" value={concept.bestUseCase} />
          <Field label="CTA placement" value={concept.ctaPlacement} />
          <Field label="Module stack" value={concept.moduleStack.join(", ")} />
          <Field label="Why it may work" value={concept.whyItWorks} />
        </div>
        {concept.risks.length > 0 && (
          <div>
            <p className="text-xs font-medium text-ink-muted">Risks</p>
            <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-muted">
              {concept.risks.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p className="text-ink-faint">{value}</p>
    </div>
  );
}

export function LayoutBrainstormView({ result }: { result: LayoutBrainstormResult }) {
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Page hierarchy and primary path</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-ink-muted">Page hierarchy</p>
            <ol className="list-decimal space-y-0.5 pl-4 text-sm text-ink-faint">
              {result.pageHierarchy.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ol>
          </div>
          <div>
            <p className="text-xs font-medium text-ink-muted">Primary task-completion path</p>
            <ol className="list-decimal space-y-0.5 pl-4 text-sm text-ink-faint">
              {result.primaryPath.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ol>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs font-medium text-ink-muted">Information architecture</p>
            <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
              {result.informationArchitecture.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-ink">Layout concepts ({result.concepts.length})</p>
        {result.concepts.map((c) => (
          <ConceptCard key={c.id} concept={c} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recommended modules and considerations</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <ListField label="Recommended modules" items={result.recommendedModules} />
          <ListField label="Accessibility considerations" items={result.accessibilityConsiderations} />
          <ListField label="Desktop considerations" items={result.desktopConsiderations} />
          <ListField label="Mobile considerations" items={result.mobileConsiderations} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>States to design</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {result.states.map((s, i) => (
            <div key={i} className="flex flex-col gap-0.5 rounded-lg border border-line bg-surface p-2.5 sm:flex-row sm:gap-2">
              <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink-muted">{s.state}</span>
              <span className="text-sm text-ink-faint">{s.guidance}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Trade-offs and validation questions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <ListField label="Trade-offs across concepts" items={result.tradeoffs} />
          <ListField label="Questions to validate with research" items={result.validationQuestions} />
        </CardContent>
      </Card>
    </div>
  );
}

function ListField({ label, items }: { label: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </div>
  );
}
