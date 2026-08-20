"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { CopyVariation, UiCopyResult } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function VariationRow({ variation, highlight }: { variation: CopyVariation; highlight?: boolean }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(variation.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  }
  return (
    <div className={`flex flex-col gap-1.5 rounded-card border p-3 ${highlight ? "border-accent/40 bg-accent/10" : "border-line bg-surface-2"}`}>
      <div className="flex items-center justify-between gap-2">
        <Badge variant={highlight ? "emerald" : "outline"}>{variation.label}</Badge>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="text-sm text-ink">&ldquo;{variation.text}&rdquo;</p>
      <div className="flex items-center gap-2 text-xs text-ink-muted">
        <span>{variation.charCount} characters</span>
        <span aria-hidden="true">-</span>
        <span>{variation.tone}</span>
      </div>
    </div>
  );
}

export function UiCopyView({ result }: { result: UiCopyResult }) {
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Recommended: {result.elementType}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <VariationRow variation={result.recommended} highlight />
          {result.alternatives.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {result.alternatives.map((v) => (
                <VariationRow key={v.id} variation={v} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Plain-language version</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink-faint">{result.plainLanguageVersion}</p>
          </CardContent>
        </Card>
        {result.accessibilityVersion && (
          <Card>
            <CardHeader>
              <CardTitle>Accessibility-friendly version</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-ink-faint">{result.accessibilityVersion}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {result.surroundingMicrocopy && result.surroundingMicrocopy.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Surrounding microcopy</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {result.surroundingMicrocopy.map((m, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <Badge variant="outline">{m.label}</Badge>
                <span className="text-ink-faint">&ldquo;{m.text}&rdquo;</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Rationale and risky wording</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-ink-muted">Rationale</p>
            <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
              {result.rationale.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          {result.riskyWording.length > 0 && (
            <div>
              <p className="text-xs font-medium text-ink-muted">Avoid</p>
              <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-faint">
                {result.riskyWording.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
