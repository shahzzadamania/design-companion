import { PLATFORM_OPTIONS, ProjectBrief, STAGE_OPTIONS } from "@/lib/types";

export type FieldType = "text" | "textarea" | "select";

export interface StepField {
  key: keyof ProjectBrief;
  label: string;
  type: FieldType;
  placeholder?: string;
  helper: string;
  example?: string;
  required?: boolean;
  options?: readonly string[];
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  fields: StepField[];
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "basics",
    title: "Project basics",
    description: "Start with what you're designing and who it's for.",
    fields: [
      {
        key: "projectName",
        label: "Project name",
        type: "text",
        placeholder: "e.g. Mesa Market",
        helper: "A short, memorable name for this project.",
        required: true,
      },
      {
        key: "productOrFeature",
        label: "Product or feature being designed",
        type: "textarea",
        placeholder: "e.g. A mobile-first marketplace for independent food producers and local buyers",
        helper: "One or two sentences describing what you're building.",
        required: true,
      },
      {
        key: "industry",
        label: "Industry or category",
        type: "text",
        placeholder: "e.g. Local commerce / food marketplace",
        helper: "Helps ground recommendations in category-appropriate patterns.",
      },
    ],
  },
  {
    id: "audience-goals",
    title: "Audience and goals",
    description: "Who you're designing for, and what success looks like for them and the business.",
    fields: [
      {
        key: "targetAudience",
        label: "Target audience",
        type: "textarea",
        placeholder: "e.g. Urban professionals aged 25-45 who want convenient, high-quality local food",
        helper: "Describe the primary user segment as specifically as you can.",
        required: true,
      },
      {
        key: "businessGoal",
        label: "Primary business goal",
        type: "textarea",
        placeholder: "e.g. Increase first-order conversion and repeat purchase",
        helper: "What outcome matters most to the business right now?",
      },
      {
        key: "userGoal",
        label: "Main user goal",
        type: "textarea",
        placeholder: "e.g. Discover trusted local products and check out quickly",
        helper: "What is the user trying to accomplish?",
      },
    ],
  },
  {
    id: "platform-stage",
    title: "Platform and stage",
    description: "Where this will live, and how far along the work is.",
    fields: [
      {
        key: "platform",
        label: "Platform",
        type: "select",
        helper: "Choose the primary surface this design work targets.",
        options: PLATFORM_OPTIONS,
      },
      {
        key: "stage",
        label: "Project stage",
        type: "select",
        helper: "This shapes how exploratory vs. refined the output should be.",
        options: STAGE_OPTIONS,
      },
    ],
  },
  {
    id: "brand-accessibility",
    title: "Brand voice and accessibility",
    description: "How this should sound, and what accessibility standards apply.",
    fields: [
      {
        key: "brandVoice",
        label: "Brand voice and writing style",
        type: "textarea",
        placeholder: "e.g. Warm, transparent, confident, locally rooted, practical",
        helper: "A few adjectives or a short description works well.",
      },
      {
        key: "accessibilityRequirements",
        label: "Accessibility requirements",
        type: "textarea",
        placeholder: "e.g. WCAG 2.1 AA-aware content and interaction guidance",
        helper: "Any standards, guidelines, or specific needs to account for.",
      },
    ],
  },
  {
    id: "constraints-system",
    title: "Constraints and design system",
    description: "What limits the solution space, and what already exists.",
    fields: [
      {
        key: "constraints",
        label: "Constraints or must-have requirements",
        type: "textarea",
        placeholder: "e.g. Small product team, limited engineering capacity this quarter",
        helper: "Team size, timeline, technical, or business constraints.",
      },
      {
        key: "designSystemNotes",
        label: "Existing design-system notes",
        type: "textarea",
        placeholder: "e.g. Uses 'Harvest UI': rounded corners, warm neutral palette, one accent green",
        helper: "Component libraries, tokens, or visual conventions already in place.",
      },
      {
        key: "competitors",
        label: "Competitors or comparable products",
        type: "textarea",
        placeholder: "e.g. Farmbox Direct, local co-op apps",
        helper: "Optional - useful for benchmarking layout and tone decisions.",
      },
    ],
  },
  {
    id: "problem-success",
    title: "Problem and success criteria",
    description: "The core problem to solve, and how you'll know it's solved.",
    fields: [
      {
        key: "problemStatement",
        label: "Current problem statement",
        type: "textarea",
        placeholder: "e.g. Users abandon checkout after uncertainty about delivery timing and minimum order value",
        helper: "As specific as possible - this drives most AI recommendations.",
        required: true,
      },
      {
        key: "successCriteria",
        label: "Success criteria",
        type: "textarea",
        placeholder: "e.g. Reduce checkout abandonment by 20%",
        helper: "How will you know the redesign worked?",
      },
    ],
  },
];
