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

function buildStructuredResponse(
  mode: GenerateOptions["mode"],
  rawContent: string,
  attachments: AttachedExcerpt[]
): StructuredResponse {
  const parsed = ResponseSchema.parse(extractJson(rawContent));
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

  return buildStructuredResponse(mode, textBlock.text, attachments);
}

async function callLocal(
  project: Project,
  mode: GenerateOptions["mode"],
  promptText: string,
  extra?: { existingCopy?: string; feedbackRecords?: FeedbackRecord[]; attachments?: AttachedExcerpt[] }
): Promise<StructuredResponse> {
  const baseUrl = process.env.LOCAL_LLM_BASE_URL || "http://localhost:11434";
  const model = process.env.LOCAL_LLM_MODEL || "qwen3.8:27b";

  const attachments = extra?.attachments ?? [];
  const system = buildSystemPrompt(mode);
  const user = buildUserPrompt(project, promptText, extra);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 180_000);

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        think: false,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Local LLM at ${baseUrl} timed out after 180s`);
    }
    throw new Error(`Could not reach local LLM at ${baseUrl} - is Ollama running? (${err instanceof Error ? err.message : "unknown error"})`);
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Local LLM error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const content = data?.message?.content;
  if (!content) throw new Error("No content in local LLM response");

  return buildStructuredResponse(mode, content, attachments);
}

async function callGroq(
  project: Project,
  mode: GenerateOptions["mode"],
  promptText: string,
  extra?: { existingCopy?: string; feedbackRecords?: FeedbackRecord[]; attachments?: AttachedExcerpt[] }
): Promise<StructuredResponse> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY not configured");
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

  const attachments = extra?.attachments ?? [];
  const system = buildSystemPrompt(mode);
  const user = buildUserPrompt(project, promptText, extra);

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("No content in Groq response");

  return buildStructuredResponse(mode, content, attachments);
}

export interface AiRequestPayload {
  mode: GenerateOptions["mode"];
  promptText: string;
  project: Project;
  existingCopy?: string;
  feedbackRecords?: FeedbackRecord[];
  weighting?: SynthesisWeighting;
  preferredProvider?: "mock" | "anthropic" | "local" | "groq";
  attachments?: AttachedExcerpt[];
}

type LiveProvider = "anthropic" | "local" | "groq";

const LIVE_CALLERS: Record<LiveProvider, typeof callAnthropic> = {
  anthropic: callAnthropic,
  local: callLocal,
  groq: callGroq,
};

function resolveEnvProvider(): "mock" | LiveProvider {
  const v = process.env.AI_PROVIDER;
  return v === "anthropic" || v === "local" || v === "groq" ? v : "mock";
}

export async function getAiResponse(
  payload: AiRequestPayload
): Promise<{ response: StructuredResponse; providerUsed: "mock" | LiveProvider; fallbackReason?: string }> {
  const configuredProvider = payload.preferredProvider ?? resolveEnvProvider();

  if (configuredProvider !== "mock") {
    try {
      const response = await LIVE_CALLERS[configuredProvider](payload.project, payload.mode, payload.promptText, {
        existingCopy: payload.existingCopy,
        feedbackRecords: payload.feedbackRecords,
        attachments: payload.attachments,
      });
      return { response, providerUsed: configuredProvider };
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
