import { z } from "zod";
import { AttachedExcerpt, FeedbackRecord, Project, StructuredResponse } from "../types";
import { attachmentNotes, contextUsedForAttachments, generateMockResponse, GenerateOptions } from "./engine";
import { buildSystemPrompt, buildUserPrompt } from "./prompts";
import { SynthesisWeighting } from "./feedback";

const ResponseSchema = z.object({
  headline: z.string(),
  answer: z.string(),
  rationale: z.array(z.string()).default([]),
  assumptions: z.array(z.string()).default([]),
  risks: z.array(z.string()).default([]),
  nextAction: z.string().default(""),
  modeSpecific: z.record(z.string(), z.unknown()).optional(),
});

function extractJson(raw: string): unknown {
  let text = raw.trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) text = fenceMatch[1].trim();
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  }
  return JSON.parse(text);
}

async function callAnthropic(
  project: Project,
  mode: GenerateOptions["mode"],
  promptText: string,
  extra?: { existingCopy?: string; feedbackRecords?: FeedbackRecord[]; attachments?: AttachedExcerpt[] }
): Promise<StructuredResponse> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  const attachments = extra?.attachments ?? [];
  const system = buildSystemPrompt(mode);
  const user = buildUserPrompt(project, promptText, extra);

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 4096,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const textBlock = (data.content ?? []).find((c: { type: string }) => c.type === "text");
  if (!textBlock) throw new Error("No text content in Anthropic response");

  const parsedRaw = extractJson(textBlock.text);
  const parsed = ResponseSchema.parse(parsedRaw);

  const notes = attachmentNotes(attachments);
  const structured: StructuredResponse = {
    mode,
    headline: parsed.headline,
    answer: parsed.answer,
    rationale: [...parsed.rationale, ...notes.rationale],
    assumptions: parsed.assumptions,
    risks: [...parsed.risks, ...notes.risks],
    nextAction: parsed.nextAction,
    contextUsed: contextUsedForAttachments(attachments),
  };

  const modeSpecific = parsed.modeSpecific as Record<string, unknown> | undefined;
  if (mode === "layout" && modeSpecific?.layout) {
    structured.layout = modeSpecific.layout as StructuredResponse["layout"];
  }
  if (mode === "copy" && modeSpecific?.copy) {
    structured.copy = modeSpecific.copy as StructuredResponse["copy"];
  }
  if (mode === "feedback" && modeSpecific?.feedbackSynthesis) {
    structured.feedbackSynthesis = modeSpecific.feedbackSynthesis as StructuredResponse["feedbackSynthesis"];
  }

  return structured;
}

export interface AiRequestPayload {
  mode: GenerateOptions["mode"];
  promptText: string;
  project: Project;
  existingCopy?: string;
  feedbackRecords?: FeedbackRecord[];
  weighting?: SynthesisWeighting;
  preferredProvider?: "mock" | "anthropic";
  attachments?: AttachedExcerpt[];
}

export async function getAiResponse(payload: AiRequestPayload): Promise<{ response: StructuredResponse; providerUsed: "mock" | "anthropic"; fallbackReason?: string }> {
  const envProvider = process.env.AI_PROVIDER === "anthropic" ? "anthropic" : "mock";
  const configuredProvider = payload.preferredProvider ?? envProvider;

  if (configuredProvider === "anthropic") {
    try {
      const response = await callAnthropic(payload.project, payload.mode, payload.promptText, {
        existingCopy: payload.existingCopy,
        feedbackRecords: payload.feedbackRecords,
        attachments: payload.attachments,
      });
      return { response, providerUsed: "anthropic" };
    } catch (err) {
      const fallback = generateMockResponse(payload);
      return {
        response: fallback,
        providerUsed: "mock",
        fallbackReason: err instanceof Error ? err.message : "Unknown error calling live AI provider",
      };
    }
  }

  const response = generateMockResponse(payload);
  return { response, providerUsed: "mock" };
}
