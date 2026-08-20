import { KbSectionKey, KnowledgeBaseEntry, ProjectBrief } from "./types";

type SeedEntry = Omit<KnowledgeBaseEntry, "id" | "createdAt">;

const ONBOARDING_SOURCE_PREFIX = "Onboarding:";

export function isOnboardingSeeded(entry: KnowledgeBaseEntry): boolean {
  return entry.source.startsWith(ONBOARDING_SOURCE_PREFIX);
}

export function buildOnboardingSeeds(brief: ProjectBrief): Partial<Record<KbSectionKey, SeedEntry[]>> {
  const seeds: Partial<Record<KbSectionKey, SeedEntry[]>> = {};

  function push(section: KbSectionKey, text: string, field: string, confidence: SeedEntry["confidence"] = "explicit") {
    if (!text || !text.trim()) return;
    if (!seeds[section]) seeds[section] = [];
    seeds[section]!.push({ text: text.trim(), confidence, source: `${ONBOARDING_SOURCE_PREFIX} ${field}` });
  }

  push("productOverview", brief.productOrFeature, "Product or feature");
  push("productOverview", brief.industry ? `Industry / category: ${brief.industry}` : "", "Industry");
  push(
    "productOverview",
    brief.competitors ? `Competitors or comparable products: ${brief.competitors}` : "",
    "Competitors"
  );
  push("audiencePersonas", brief.targetAudience, "Target audience");
  push("businessObjectives", brief.businessGoal, "Business goal");
  push("businessObjectives", brief.successCriteria ? `Success criteria: ${brief.successCriteria}` : "", "Success criteria");
  push("userGoals", brief.userGoal, "User goal");
  push("userProblems", brief.problemStatement, "Problem statement");
  push("brandVoice", brief.brandVoice, "Brand voice");
  push("uxAccessibility", brief.accessibilityRequirements, "Accessibility requirements");
  push("platformConstraints", brief.platform ? `Platform: ${brief.platform}` : "", "Platform");
  push("platformConstraints", brief.constraints, "Constraints");
  push("designSystem", brief.designSystemNotes, "Design-system notes");

  return seeds;
}
