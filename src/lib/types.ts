import { z } from "zod";

// ---------------------------------------------------------------------------
// Enums / literal unions
// ---------------------------------------------------------------------------

export const PLATFORM_OPTIONS = [
  "web",
  "mobile app",
  "responsive web",
  "tablet",
  "internal tool",
  "kiosk",
  "other",
] as const;
export type Platform = (typeof PLATFORM_OPTIONS)[number];

export const STAGE_OPTIONS = [
  "discovery",
  "concept",
  "wireframing",
  "UI design",
  "usability testing",
  "optimization",
  "launch",
] as const;
export type ProjectStage = (typeof STAGE_OPTIONS)[number];

export const AI_MODES = [
  "ask",
  "layout",
  "copy",
  "feedback",
  "context",
] as const;
export type AiMode = (typeof AI_MODES)[number];

export const MODE_LABELS: Record<AiMode, string> = {
  ask: "Ask Design Companion",
  layout: "Layout Brainstorm",
  copy: "UI Copy Studio",
  feedback: "Feedback Synthesis",
  context: "Project Context",
};

export const CONFIDENCE_LEVELS = [
  "explicit",
  "inferred",
  "missing",
] as const;
export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number];

export const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  explicit: "Explicit project input",
  inferred: "Inferred assumption",
  missing: "Missing or unresolved",
};

export const READINESS_LEVELS = ["ready", "mostly-ready", "missing-context"] as const;
export type ReadinessLevel = (typeof READINESS_LEVELS)[number];

export const READINESS_LABELS: Record<ReadinessLevel, string> = {
  ready: "Ready",
  "mostly-ready": "Mostly ready",
  "missing-context": "Missing context",
};

export const KB_SECTION_KEYS = [
  "productOverview",
  "audiencePersonas",
  "jobsToBeDone",
  "userProblems",
  "businessObjectives",
  "userGoals",
  "brandVoice",
  "uxAccessibility",
  "platformConstraints",
  "designSystem",
  "sourceFiles",
  "assumptions",
  "openQuestions",
] as const;
export type KbSectionKey = (typeof KB_SECTION_KEYS)[number];

export const KB_SECTION_LABELS: Record<KbSectionKey, string> = {
  productOverview: "Product overview",
  audiencePersonas: "Audience and personas",
  jobsToBeDone: "Jobs to be done",
  userProblems: "User problems",
  businessObjectives: "Business objectives",
  userGoals: "User goals",
  brandVoice: "Brand voice",
  uxAccessibility: "UX and accessibility requirements",
  platformConstraints: "Platform and technical constraints",
  designSystem: "Design-system guidance",
  sourceFiles: "Source files and notes",
  assumptions: "Assumptions",
  openQuestions: "Open questions",
};

export const SEVERITY_LEVELS = ["critical", "high", "medium", "low"] as const;
export type Severity = (typeof SEVERITY_LEVELS)[number];

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export const UI_ELEMENT_TYPES = [
  "button",
  "heading",
  "label",
  "tooltip",
  "onboarding step",
  "form field",
  "validation message",
  "empty state",
  "error state",
  "confirmation screen",
  "modal",
  "notification",
  "pricing block",
  "settings description",
] as const;
export type UiElementType = (typeof UI_ELEMENT_TYPES)[number];

// ---------------------------------------------------------------------------
// Project + onboarding
// ---------------------------------------------------------------------------

export const ProjectBriefSchema = z.object({
  projectName: z.string().default(""),
  productOrFeature: z.string().default(""),
  industry: z.string().default(""),
  targetAudience: z.string().default(""),
  businessGoal: z.string().default(""),
  userGoal: z.string().default(""),
  platform: z.enum(PLATFORM_OPTIONS).default("responsive web"),
  stage: z.enum(STAGE_OPTIONS).default("concept"),
  brandVoice: z.string().default(""),
  accessibilityRequirements: z.string().default(""),
  constraints: z.string().default(""),
  designSystemNotes: z.string().default(""),
  competitors: z.string().default(""),
  problemStatement: z.string().default(""),
  successCriteria: z.string().default(""),
});
export type ProjectBrief = z.infer<typeof ProjectBriefSchema>;

export interface KnowledgeBaseEntry {
  id: string;
  text: string;
  confidence: ConfidenceLevel;
  source: string; // e.g. "Onboarding: Business goal", "Session note", "Upload: notes.txt"
  createdAt: string;
}

export type KnowledgeBase = Record<KbSectionKey, KnowledgeBaseEntry[]>;

export interface SourceFile {
  id: string;
  name: string;
  kind: "pdf" | "docx" | "txt" | "csv" | "json" | "image" | "markdown" | "other";
  sizeLabel: string;
  description: string;
  indexedContent?: string; // parsed text content, when available
  annotation?: string; // manual annotation, mainly for images
  addedAt: string;
}

/**
 * A source file the user explicitly attached to a single request. Only carries
 * information we genuinely have: extracted text for parseable types, or the
 * user's own annotation for types we cannot parse. Never fabricated content.
 */
export interface AttachedExcerpt {
  id: string;
  name: string;
  kind: SourceFile["kind"];
  /** True when real text was extracted from the file. */
  parsed: boolean;
  /** Extracted text, present only when `parsed` is true. */
  excerpt?: string;
  /** User-written description, used when the file type cannot be parsed. */
  annotation?: string;
}

export interface SessionRecord {
  id: string;
  startedAt: string;
  summaryOfObjective: string;
  newNotes: string[];
  newFileIds: string[];
  openQuestionsAtStart: string[];
}

export interface Project {
  id: string;
  createdAt: string;
  updatedAt: string;
  brief: ProjectBrief;
  knowledgeBase: KnowledgeBase;
  sourceFiles: SourceFile[];
  sessions: SessionRecord[];
  isDemo?: boolean;
}

// ---------------------------------------------------------------------------
// Chat / AI response structures
// ---------------------------------------------------------------------------

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  mode: AiMode;
  createdAt: string;
  prompt?: string; // for user messages
  existingCopy?: string; // for user messages in UI Copy Studio, so regenerate can reuse it
  attachments?: AttachedExcerpt[]; // for user messages, so regenerate can reuse them
  response?: StructuredResponse; // for assistant messages
  isFollowUp?: boolean;
  providerUsed?: "mock" | "anthropic" | "local" | "groq"; // for assistant messages
  fallbackReason?: string; // for assistant messages: set when live mode was requested but fell back to mock
}

export interface StructuredResponse {
  headline: string;
  answer: string;
  rationale: string[];
  assumptions: string[];
  contextUsed: ContextUsedItem[];
  risks: string[];
  nextAction: string;
  mode: AiMode;
  layout?: LayoutBrainstormResult;
  copy?: UiCopyResult;
  feedbackSynthesis?: FeedbackSynthesisResult;
}

export interface ContextUsedItem {
  section: KbSectionKey | "sourceFile" | "sessionNote";
  label: string;
  confidence: ConfidenceLevel;
}

// Layout brainstorm ----------------------------------------------------------

export interface LayoutConcept {
  id: string;
  name: string;
  summary: string;
  bestUseCase: string;
  moduleStack: string[];
  wireframe: string[]; // ordered list of block labels, rendered as text wireframe
  ctaPlacement: string;
  risks: string[];
  whyItWorks: string;
}

export interface LayoutBrainstormResult {
  pageHierarchy: string[];
  primaryPath: string[];
  informationArchitecture: string[];
  concepts: LayoutConcept[];
  recommendedModules: string[];
  desktopConsiderations: string[];
  mobileConsiderations: string[];
  states: { state: string; guidance: string }[];
  accessibilityConsiderations: string[];
  tradeoffs: string[];
  validationQuestions: string[];
}

// UI copy studio --------------------------------------------------------------

export interface CopyVariation {
  id: string;
  label: string; // e.g. "Recommended", "Warmer alternative", "Shorter alternative"
  text: string;
  charCount: number;
  tone: string;
}

export interface UiCopyResult {
  elementType: string;
  recommended: CopyVariation;
  alternatives: CopyVariation[];
  plainLanguageVersion: string;
  accessibilityVersion?: string;
  rationale: string[];
  riskyWording: string[];
  surroundingMicrocopy?: { label: string; text: string }[];
}

// Feedback synthesis -----------------------------------------------------------

export interface FeedbackRecord {
  id: string;
  participantId: string;
  segment: string;
  task: string;
  severity: Severity;
  observedBehavior: string;
  quote: string;
  outcome: "success" | "failure" | "partial";
}

export interface FeedbackTheme {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  frequency: number;
  affectedJourneys: string[];
  quotes: string[];
  evidence: string[];
  interpretation: string[];
  rootCauseHypotheses: string[];
  recommendedActions: string[];
  priorityScore: number;
  confidence: "high" | "medium" | "low";
}

export interface FeedbackSynthesisResult {
  executiveSummary: string;
  themes: FeedbackTheme[];
  openQuestions: string[];
  stakeholderSummary: string;
  weighting: { severity: number; frequency: number; strategic: number };
  totalRecordsAnalyzed: number;
}

// ---------------------------------------------------------------------------
// Saved artifacts
// ---------------------------------------------------------------------------

export type ArtifactKind = "layout" | "copy" | "feedback" | "note";

export interface SavedArtifact {
  id: string;
  kind: ArtifactKind;
  title: string;
  createdAt: string;
  sourceMessageId: string;
  content: StructuredResponse;
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface AppSettings {
  aiProvider: "mock" | "anthropic" | "local" | "groq";
}
