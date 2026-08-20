"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { ONBOARDING_STEPS } from "./steps";
import { ProjectBrief } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { DEMO_BRIEF } from "@/lib/demo-data";
import { Card, CardContent } from "@/components/ui/card";

export function OnboardingWizard({ projectId, initialBrief }: { projectId: string; initialBrief: ProjectBrief }) {
  const router = useRouter();
  const updateBrief = useStore((s) => s.updateBrief);
  const seedKnowledgeBaseFromBrief = useStore((s) => s.seedKnowledgeBaseFromBrief);
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<ProjectBrief>(initialBrief);

  const step = ONBOARDING_STEPS[stepIndex];
  const isLastStep = stepIndex === ONBOARDING_STEPS.length - 1;
  const progressPct = Math.round(((stepIndex + 1) / (ONBOARDING_STEPS.length + 1)) * 100);

  function set<K extends keyof ProjectBrief>(key: K, value: ProjectBrief[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function persistAndFinish() {
    updateBrief(projectId, form);
    seedKnowledgeBaseFromBrief(projectId);
    router.push(`/project/${projectId}/check-in`);
  }

  function loadSample() {
    setForm(DEMO_BRIEF);
  }

  function next() {
    updateBrief(projectId, form);
    if (isLastStep) {
      persistAndFinish();
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  function back() {
    if (stepIndex === 0) return;
    setStepIndex((i) => i - 1);
  }

  function skipStep() {
    updateBrief(projectId, form);
    if (isLastStep) persistAndFinish();
    else setStepIndex((i) => i + 1);
  }

  const requiredMissing = step.fields.filter((f) => f.required && !form[f.key]?.toString().trim());
  const hasOptional = step.fields.some((f) => !f.required);

  return (
    <main id="main-content" className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-accent">
          <Sparkles className="h-4 w-4" />
          <span className="text-sm font-semibold uppercase tracking-wide">New project setup</span>
        </div>
        <Button variant="ghost" size="sm" onClick={loadSample}>
          Load sample content
        </Button>
      </div>

      <div className="space-y-2">
        <Progress value={progressPct} />
        <p className="text-xs text-ink-muted">
          Step {stepIndex + 1} of {ONBOARDING_STEPS.length} - {step.title}
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-5 pt-6">
          <div>
            <h1 className="text-lg font-semibold text-ink">{step.title}</h1>
            <p className="text-sm text-ink-muted">{step.description}</p>
          </div>

          {step.fields.map((field) => (
            <div key={field.key} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <Label htmlFor={field.key}>
                  {field.label}
                  {field.required && (
                    <>
                      <span className="ml-1 text-negative" aria-hidden="true">
                        *
                      </span>
                      <span className="sr-only"> (required)</span>
                    </>
                  )}
                  {!field.required && <span className="ml-1 text-xs font-normal text-ink-muted">(optional)</span>}
                </Label>
              </div>
              {field.type === "textarea" && (
                <Textarea
                  id={field.key}
                  value={form[field.key]?.toString() ?? ""}
                  placeholder={field.placeholder}
                  rows={3}
                  aria-describedby={`${field.key}-helper`}
                  aria-required={field.required}
                  onChange={(e) => set(field.key, e.target.value as never)}
                />
              )}
              {field.type === "text" && (
                <Input
                  id={field.key}
                  value={form[field.key]?.toString() ?? ""}
                  placeholder={field.placeholder}
                  aria-describedby={`${field.key}-helper`}
                  aria-required={field.required}
                  onChange={(e) => set(field.key, e.target.value as never)}
                />
              )}
              {field.type === "select" && field.options && (
                <Select
                  id={field.key}
                  value={form[field.key]?.toString() ?? ""}
                  aria-describedby={`${field.key}-helper`}
                  onChange={(e) => set(field.key, e.target.value as never)}
                >
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              )}
              <p id={`${field.key}-helper`} className="text-xs text-ink-muted">
                {field.helper}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" onClick={back} disabled={stepIndex === 0}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex items-center gap-2">
          {hasOptional && !isLastStep && (
            <Button variant="ghost" onClick={skipStep}>
              Skip step
            </Button>
          )}
          <Button onClick={next} variant="primary" disabled={requiredMissing.length > 0}>
            {isLastStep ? (
              <>
                <Check className="h-4 w-4" /> Finish setup
              </>
            ) : (
              <>
                Continue <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
      {requiredMissing.length > 0 && (
        <p className="text-right text-xs text-negative" role="status">
          Please fill in: {requiredMissing.map((f) => f.label).join(", ")}
        </p>
      )}
    </main>
  );
}
