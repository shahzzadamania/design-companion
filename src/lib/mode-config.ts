import { LayoutGrid, MessagesSquare, PenSquare, SlidersHorizontal, Sparkle } from "lucide-react";
import { AiMode } from "./types";

export interface ModeConfig {
  mode: AiMode;
  label: string;
  shortLabel: string;
  description: string;
  icon: typeof Sparkle;
  suggestions: string[];
}

export const MODE_CONFIGS: Record<AiMode, ModeConfig> = {
  ask: {
    mode: "ask",
    label: "Ask Design Companion",
    shortLabel: "Ask",
    description: "General-purpose help grounded in your project context.",
    icon: MessagesSquare,
    suggestions: [
      "What should we test first to reduce checkout abandonment?",
      "Summarize the current state of this project for a new team member.",
      "What questions should we ask users in the next round of testing?",
      "What would most improve repeat purchase rate, based on what we know?",
    ],
  },
  layout: {
    mode: "layout",
    label: "Layout Brainstorm",
    shortLabel: "Layout",
    description: "Explore page hierarchies, IA, and layout concepts with trade-offs.",
    icon: LayoutGrid,
    suggestions: [
      "Suggest three mobile-first checkout layouts that make delivery eligibility visible before users add items to their basket.",
      "Create a product page structure that increases trust in independent producers without distracting from the purchase journey.",
      "What empty and error states should we design for delivery postcode validation?",
      "Design a reorder flow so returning users can quickly repeat a past basket.",
    ],
  },
  copy: {
    mode: "copy",
    label: "UI Copy Studio",
    shortLabel: "Copy",
    description: "Generate and refine UI copy: buttons, errors, empty states, and more.",
    icon: PenSquare,
    suggestions: [
      "Write concise microcopy for a basket progress message that explains how much more the user needs to add to reach the delivery minimum.",
      "Create three error messages for an unavailable delivery slot, using a warm and practical tone.",
      "Improve this button label: Continue.",
      "Write an empty state for a search with no matching local products.",
      "Write a payment confirmation message that reassures a first-time buyer their card hasn't been charged twice.",
    ],
  },
  feedback: {
    mode: "feedback",
    label: "Feedback Synthesis",
    shortLabel: "Feedback",
    description: "Turn raw usability feedback into prioritized, evidence-based insights.",
    icon: SlidersHorizontal,
    suggestions: [
      "Summarize the main causes of checkout abandonment in this feedback.",
      "Identify the highest-priority usability issues affecting delivery selection.",
      "Create a stakeholder-ready summary with recommended next steps.",
      "Separate direct evidence from interpretation and assumptions.",
      "Which findings need more research before we act on them?",
    ],
  },
  context: {
    mode: "context",
    label: "Project Context",
    shortLabel: "Context",
    description: "Understand what the AI knows, assumes, and still needs to know.",
    icon: Sparkle,
    suggestions: [
      "What important information is missing before we redesign the checkout?",
      "Summarize what this project currently assumes about the target user.",
      "Which constraints should influence our layout concepts?",
      "What's still unconfirmed about the minimum order value?",
    ],
  },
};

export const MODE_ORDER: AiMode[] = ["ask", "layout", "copy", "feedback", "context"];
