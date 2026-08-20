import {
  KB_SECTION_KEYS,
  KB_SECTION_LABELS,
  KbSectionKey,
  KnowledgeBase,
  Project,
  ReadinessLevel,
} from "../types";

export interface KbGap {
  section: KbSectionKey;
  label: string;
  reason: string;
}

export interface ReadinessReport {
  level: ReadinessLevel;
  score: number; // 0-100
  filledSections: number;
  totalSections: number;
  gaps: KbGap[];
  contradictions: string[];
  improvementSuggestions: string[];
}

const CRITICAL_SECTIONS: KbSectionKey[] = [
  "productOverview",
  "audiencePersonas",
  "userProblems",
  "businessObjectives",
  "userGoals",
];

export function assessReadiness(kb: KnowledgeBase): ReadinessReport {
  const gaps: KbGap[] = [];
  let filledSections = 0;
  let explicitCount = 0;
  let inferredCount = 0;
  let totalEntries = 0;

  for (const key of KB_SECTION_KEYS) {
    const entries = kb[key] ?? [];
    totalEntries += entries.length;
    if (entries.length === 0) {
      gaps.push({
        section: key,
        label: KB_SECTION_LABELS[key],
        reason: CRITICAL_SECTIONS.includes(key)
          ? "No information provided yet. This is a core section and will limit output quality."
          : "No information provided yet.",
      });
    } else {
      filledSections += 1;
      for (const e of entries) {
        if (e.confidence === "explicit") explicitCount += 1;
        if (e.confidence === "inferred") inferredCount += 1;
      }
    }
  }

  const openQuestions = kb.openQuestions?.length ?? 0;
  const criticalFilled = CRITICAL_SECTIONS.filter((k) => (kb[k]?.length ?? 0) > 0).length;

  const coverageScore = (filledSections / KB_SECTION_KEYS.length) * 60;
  const explicitRatio = totalEntries > 0 ? explicitCount / totalEntries : 0;
  const qualityScore = explicitRatio * 30;
  const criticalScore = (criticalFilled / CRITICAL_SECTIONS.length) * 10;
  const openQuestionPenalty = Math.min(10, openQuestions * 2);

  const score = Math.round(
    Math.max(0, Math.min(100, coverageScore + qualityScore + criticalScore - openQuestionPenalty))
  );

  let level: ReadinessLevel;
  if (score >= 75 && criticalFilled === CRITICAL_SECTIONS.length) {
    level = "ready";
  } else if (score >= 45) {
    level = "mostly-ready";
  } else {
    level = "missing-context";
  }

  const contradictions: string[] = [];
  const platformNotes = kb.platformConstraints ?? [];
  const designNotes = kb.designSystem ?? [];
  if (platformNotes.length > 0 && designNotes.length === 0) {
    contradictions.push(
      "Platform constraints are defined but no design-system guidance is recorded — recommendations may not align with existing components."
    );
  }

  const improvementSuggestions: string[] = [];
  if (gaps.some((g) => CRITICAL_SECTIONS.includes(g.section))) {
    improvementSuggestions.push(
      "Add the missing core sections (product overview, audience, problems, objectives, goals) for materially better recommendations."
    );
  }
  if (inferredCount > explicitCount && totalEntries > 0) {
    improvementSuggestions.push(
      "Most of what the AI knows is inferred rather than confirmed. Review assumptions and convert the important ones into explicit input."
    );
  }
  if (openQuestions > 0) {
    improvementSuggestions.push(
      `${openQuestions} open question${openQuestions === 1 ? "" : "s"} remain unresolved and may be limiting output precision.`
    );
  }
  if ((kb.sourceFiles?.length ?? 0) === 0) {
    improvementSuggestions.push(
      "No source files or research notes have been added yet. Uploading usability notes, research, or reference material will sharpen synthesis quality."
    );
  }
  if (improvementSuggestions.length === 0) {
    improvementSuggestions.push("Context is in good shape. Keep it updated as the project evolves.");
  }

  return {
    level,
    score,
    filledSections,
    totalSections: KB_SECTION_KEYS.length,
    gaps,
    contradictions,
    improvementSuggestions,
  };
}

export function summarizeProjectForCheckIn(project: Project) {
  const kb = project.knowledgeBase;
  const lastSession = project.sessions[project.sessions.length - 1];
  return {
    objective: project.brief.problemStatement || project.brief.userGoal || "No problem statement recorded yet.",
    audience: project.brief.targetAudience || "Not yet defined.",
    stage: project.brief.stage,
    constraints: project.brief.constraints || "None recorded.",
    openQuestions: kb.openQuestions?.map((e) => e.text) ?? [],
    lastSessionSummary: lastSession?.summaryOfObjective ?? "This is the first session for this project.",
    readiness: assessReadiness(kb),
  };
}
