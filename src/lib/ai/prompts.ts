import { AiMode, AttachedExcerpt, FeedbackRecord, Project } from "../types";

const RESPONSE_SHAPE_NOTE = `Respond with ONLY a single JSON object (no markdown fences, no commentary) matching this shape:
{
  "headline": string,
  "answer": string,
  "rationale": string[],
  "assumptions": string[],
  "risks": string[],
  "nextAction": string,
  "modeSpecific": { ... mode-specific fields, see below }
}`;

function projectContextBlock(project: Project): string {
  const b = project.brief;
  const kb = project.knowledgeBase;
  const kbLines = Object.entries(kb)
    .filter(([, entries]) => entries.length > 0)
    .map(([key, entries]) => `- ${key}: ${entries.map((e) => e.text).join(" | ")}`)
    .join("\n");

  return `PROJECT BRIEF
Name: ${b.projectName}
Product/feature: ${b.productOrFeature}
Industry: ${b.industry}
Target audience: ${b.targetAudience}
Business goal: ${b.businessGoal}
User goal: ${b.userGoal}
Platform: ${b.platform}
Stage: ${b.stage}
Brand voice: ${b.brandVoice}
Accessibility requirements: ${b.accessibilityRequirements}
Constraints: ${b.constraints}
Design system notes: ${b.designSystemNotes}
Problem statement: ${b.problemStatement}
Success criteria: ${b.successCriteria}

KNOWLEDGE BASE
${kbLines || "(no additional knowledge base entries yet)"}`;
}

const MODE_INSTRUCTIONS: Record<AiMode, string> = {
  layout: `You are in Layout Brainstorm mode. Produce "modeSpecific.layout" with this shape:
{
  "pageHierarchy": string[],
  "primaryPath": string[],
  "informationArchitecture": string[],
  "concepts": [{ "name": string, "summary": string, "bestUseCase": string, "moduleStack": string[], "wireframe": string[] (text wireframe block labels), "ctaPlacement": string, "risks": string[], "whyItWorks": string }] (at least 3),
  "recommendedModules": string[],
  "desktopConsiderations": string[],
  "mobileConsiderations": string[],
  "states": [{ "state": string, "guidance": string }] (cover empty, loading, success, error, and one edge case),
  "accessibilityConsiderations": string[],
  "tradeoffs": string[],
  "validationQuestions": string[]
}
Use text-based wireframe blocks, never describe images. Ground every recommendation in the project brief and knowledge base provided.`,
  copy: `You are in UI Copy Studio mode. Produce "modeSpecific.copy" with this shape:
{
  "elementType": string,
  "recommended": { "label": "Recommended", "text": string, "charCount": number, "tone": string },
  "alternatives": [{ "label": string, "text": string, "charCount": number, "tone": string }] (2-3),
  "plainLanguageVersion": string,
  "accessibilityVersion": string,
  "rationale": string[],
  "riskyWording": string[],
  "surroundingMicrocopy": [{ "label": string, "text": string }]
}
Write copy in the project's stated brand voice. For error/validation copy, be specific about cause and next step, and avoid blaming language. For buttons, prefer action-led labels over "Submit"/"Continue"/"Click here" unless genuinely clearest.`,
  feedback: `You are in Feedback Synthesis mode. Produce "modeSpecific.feedbackSynthesis" with this shape:
{
  "executiveSummary": string,
  "themes": [{ "title": string, "description": string, "severity": "critical"|"high"|"medium"|"low", "frequency": number, "affectedJourneys": string[], "quotes": string[], "evidence": string[], "interpretation": string[], "rootCauseHypotheses": string[], "recommendedActions": string[], "priorityScore": number, "confidence": "high"|"medium"|"low" }],
  "openQuestions": string[],
  "stakeholderSummary": string
}
Use the provided synthetic feedback records as evidence. Separate direct evidence (quotes/observations) from interpretation. Never imply this is real research; it is explicitly synthetic demo data. Use priority = severity x frequency x strategic importance.`,
  ask: `You are in Ask Design Companion mode, a general-purpose assistant grounded in the project's knowledge base. Answer directly and concisely. No "modeSpecific" field is required.`,
  context: `You are in Project Context mode, helping the team understand what the AI currently knows, what it assumes, and what's missing. Reference the knowledge base explicitly. No "modeSpecific" field is required.`,
};

export function buildSystemPrompt(mode: AiMode): string {
  return `You are Design Companion, an internal AI workspace for product, brand, UX, and design teams. You help brainstorm layouts, write UI copy, synthesize usability feedback, and manage project context.

All outputs are clearly labeled AI-generated drafts that require human review. Never claim to have accessed systems or files beyond what is explicitly provided in this prompt.

${MODE_INSTRUCTIONS[mode]}

${RESPONSE_SHAPE_NOTE}`;
}

export function buildUserPrompt(
  project: Project,
  promptText: string,
  extra?: { existingCopy?: string; feedbackRecords?: FeedbackRecord[]; attachments?: AttachedExcerpt[] }
): string {
  const parts = [projectContextBlock(project), "", `USER REQUEST:\n${promptText}`];
  if (extra?.existingCopy) {
    parts.push("", `EXISTING COPY TO IMPROVE:\n${extra.existingCopy}`);
  }
  if (extra?.attachments && extra.attachments.length > 0) {
    parts.push(
      "",
      "ATTACHED SOURCE FILES. Only the text shown below is available to you. For files marked" +
        " REFERENCE ONLY you have NOT seen the contents — do not invent or infer what they contain," +
        " and say so plainly if the request depends on them:",
      ...extra.attachments.map((a) => {
        if (a.parsed && a.excerpt) {
          return `- ${a.name} (${a.kind}, text extracted):\n"""\n${a.excerpt}\n"""`;
        }
        if (a.annotation && a.annotation.trim()) {
          return `- ${a.name} (${a.kind}, REFERENCE ONLY - not parsed). User's annotation: "${a.annotation}"`;
        }
        return `- ${a.name} (${a.kind}, REFERENCE ONLY - not parsed, no annotation provided)`;
      })
    );
  }
  if (extra?.feedbackRecords && extra.feedbackRecords.length > 0) {
    parts.push(
      "",
      `SYNTHETIC FEEDBACK RECORDS (${extra.feedbackRecords.length}):`,
      ...extra.feedbackRecords.map(
        (r) =>
          `- [${r.participantId}/${r.segment}] task=${r.task} severity=${r.severity} outcome=${r.outcome} observed="${r.observedBehavior}" quote="${r.quote}"`
      )
    );
  }
  return parts.join("\n");
}
