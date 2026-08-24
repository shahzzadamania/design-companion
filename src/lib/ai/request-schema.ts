import { z } from "zod";
import {
  AI_MODES,
  CONFIDENCE_LEVELS,
  KB_SECTION_KEYS,
  PLATFORM_OPTIONS,
  SEVERITY_LEVELS,
  STAGE_OPTIONS,
} from "../types";

/**
 * Runtime validation for everything the client can send to /api/ai-response.
 * Kept intentionally practical rather than exhaustive: it verifies shape and
 * types (so a malformed request fails fast with a clear message) without
 * duplicating every business rule already enforced client-side.
 */

const KnowledgeBaseEntrySchema = z.object({
  id: z.string(),
  text: z.string(),
  confidence: z.enum(CONFIDENCE_LEVELS),
  source: z.string(),
  createdAt: z.string(),
});

const KnowledgeBaseSchema = z.object(
  Object.fromEntries(KB_SECTION_KEYS.map((key) => [key, z.array(KnowledgeBaseEntrySchema)])) as Record<
    (typeof KB_SECTION_KEYS)[number],
    z.ZodArray<typeof KnowledgeBaseEntrySchema>
  >
);

const SourceFileSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(["pdf", "docx", "txt", "csv", "json", "image", "markdown", "other"]),
  sizeLabel: z.string(),
  description: z.string(),
  indexedContent: z.string().optional(),
  annotation: z.string().optional(),
  addedAt: z.string(),
});

const SessionRecordSchema = z.object({
  id: z.string(),
  startedAt: z.string(),
  summaryOfObjective: z.string(),
  newNotes: z.array(z.string()),
  newFileIds: z.array(z.string()),
  openQuestionsAtStart: z.array(z.string()),
});

const ProjectBriefSchema = z.object({
  projectName: z.string(),
  productOrFeature: z.string(),
  industry: z.string(),
  targetAudience: z.string(),
  businessGoal: z.string(),
  userGoal: z.string(),
  platform: z.enum(PLATFORM_OPTIONS),
  stage: z.enum(STAGE_OPTIONS),
  brandVoice: z.string(),
  accessibilityRequirements: z.string(),
  constraints: z.string(),
  designSystemNotes: z.string(),
  competitors: z.string(),
  problemStatement: z.string(),
  successCriteria: z.string(),
});

const ProjectSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string(),
  updatedAt: z.string(),
  brief: ProjectBriefSchema,
  knowledgeBase: KnowledgeBaseSchema,
  sourceFiles: z.array(SourceFileSchema),
  sessions: z.array(SessionRecordSchema),
  isDemo: z.boolean().optional(),
});

const FeedbackRecordSchema = z.object({
  id: z.string(),
  participantId: z.string(),
  segment: z.string(),
  task: z.string(),
  severity: z.enum(SEVERITY_LEVELS),
  observedBehavior: z.string(),
  quote: z.string(),
  outcome: z.enum(["success", "failure", "partial"]),
});

const AttachedExcerptSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(["pdf", "docx", "txt", "csv", "json", "image", "markdown", "other"]),
  parsed: z.boolean(),
  excerpt: z.string().optional(),
  annotation: z.string().optional(),
});

const WeightingSchema = z.object({
  severity: z.number(),
  frequency: z.number(),
  strategic: z.number(),
});

export const AiRequestSchema = z.object({
  mode: z.enum(AI_MODES),
  promptText: z.string().min(1, "promptText must not be empty"),
  project: ProjectSchema,
  existingCopy: z.string().optional(),
  feedbackRecords: z.array(FeedbackRecordSchema).optional(),
  weighting: WeightingSchema.optional(),
  preferredProvider: z.enum(["mock", "anthropic", "local", "groq"]).optional(),
  attachments: z.array(AttachedExcerptSchema).optional(),
});

export type ValidatedAiRequest = z.infer<typeof AiRequestSchema>;
