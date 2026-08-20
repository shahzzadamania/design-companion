import { CopyVariation, Project, UiCopyResult } from "../types";
import { makeId } from "../utils";
import { extractCharLimit, pickElementType } from "./keywords";

function variation(label: string, text: string, tone: string): CopyVariation {
  return { id: makeId("copy"), label, text, charCount: text.length, tone };
}

function brandTone(project: Project): string {
  return project.brief.brandVoice || "clear and professional";
}

interface CopyScenario {
  recommended: CopyVariation;
  alternatives: CopyVariation[];
  plainLanguageVersion: string;
  accessibilityVersion?: string;
  rationale: string[];
  riskyWording: string[];
  surroundingMicrocopy?: { label: string; text: string }[];
}

function buildButtonCopy(project: Project, promptText: string): CopyScenario {
  const t = promptText.toLowerCase();
  const isDestructive = /remove|delete|cancel order|cancel subscription/.test(t);
  const isImprove = /improve this|continue|submit|click here/.test(t);

  if (isDestructive) {
    return {
      recommended: variation("Recommended", "Remove item", "direct, low-drama"),
      alternatives: [
        variation("With confirmation context", "Yes, remove item", "explicit confirmation"),
        variation("Reversible framing", "Remove (undo available)", "reassuring"),
      ],
      plainLanguageVersion: "Remove item",
      accessibilityVersion: "Remove [item name] from basket",
      rationale: [
        "Action-led label states exactly what will happen rather than a vague 'OK' or 'Confirm'.",
        "Since this is a destructive action, pairing it with an undo affordance (toast) reduces risk without adding a confirmation dialog that slows down frequent use.",
      ],
      riskyWording: ["Avoid 'Delete' for basket items — it reads as more permanent/severe than the action warrants when undo is available.", "Avoid unlabeled icon-only buttons for this action without an accessible name."],
      surroundingMicrocopy: [{ label: "Undo toast", text: "Item removed. Undo" }],
    };
  }

  if (isImprove && t.includes("continue")) {
    return {
      recommended: variation("Recommended", "Choose delivery slot", `${brandTone(project)} tone, specific to the next step`),
      alternatives: [
        variation("Shorter alternative", "Pick a slot", "casual"),
        variation("Reassurance-forward", "Continue to delivery options", "familiar pattern, slightly more descriptive than plain 'Continue'"),
      ],
      plainLanguageVersion: "Choose delivery slot",
      rationale: [
        "\"Continue\" is vague — it doesn't tell the user what happens next. Naming the next concrete step (choosing a delivery slot) sets expectations and reduces hesitation.",
        "Action-led labels consistently outperform generic labels like 'Submit' or 'Continue' because they preview the outcome.",
      ],
      riskyWording: ["Avoid 'Next' alone — still vague.", "Avoid overpromising speed (e.g. 'Continue instantly') if delivery slot availability can vary."],
    };
  }

  return {
    recommended: variation("Recommended", "Add to basket", `${brandTone(project)}, action-led`),
    alternatives: [
      variation("Warmer alternative", "Add to your basket", "slightly more personal"),
      variation("Compact alternative", "Add", "for dense card layouts where space is limited"),
    ],
    plainLanguageVersion: "Add to basket",
    accessibilityVersion: "Add [product name] to basket",
    rationale: [
      "Action-led labels like 'Add to basket' are clearer than generic labels like 'Submit' or 'Click here'.",
      "Including the product name in the accessible name (via aria-label) helps screen reader users distinguish between many identical buttons on a listing page.",
    ],
    riskyWording: ["Avoid 'Buy now' if the action only adds to basket rather than completing a purchase — it overstates the action."],
  };
}

function buildErrorCopy(project: Project, promptText: string): CopyScenario {
  const t = promptText.toLowerCase();
  const isSlot = /slot|delivery/.test(t);
  const isPayment = /payment|card|pay/.test(t);

  if (isSlot) {
    return {
      recommended: variation(
        "Recommended",
        "This delivery slot just filled up. Choose another time below — your basket is saved.",
        `${brandTone(project)}, specific and reassuring`
      ),
      alternatives: [
        variation("Warmer alternative", "That slot got snapped up while you were shopping. Pick another one — nothing in your basket is lost.", "warm, conversational"),
        variation("Compact alternative", "Slot unavailable. Choose another time.", "terse, for space-constrained inline banners"),
      ],
      plainLanguageVersion: "This delivery time is no longer available. Please pick a different one.",
      accessibilityVersion: "Error: the selected delivery slot is no longer available. Choose a different delivery slot from the list below.",
      rationale: [
        "Names the specific cause (slot filled) instead of a generic failure message, directly addressing the usability finding where 'Something went wrong' left users confused.",
        "Reassures the user that their basket is preserved, reducing anxiety about having to start over.",
        "Avoids blaming language ('you were too slow') in favor of neutral, practical framing.",
      ],
      riskyWording: ["Avoid 'Something went wrong' — too vague for a resolvable, specific situation.", "Avoid implying user error (e.g. 'You took too long to check out')."],
    };
  }

  if (isPayment) {
    return {
      recommended: variation(
        "Recommended",
        "We couldn't process your card. Double-check the number and expiry date, or try a different payment method.",
        `${brandTone(project)}, specific and actionable`
      ),
      alternatives: [
        variation("Shorter alternative", "Card declined. Check your details or use a different card.", "compact"),
        variation("Supportive alternative", "Your payment didn't go through this time. No charge was made — please check your card details and try again.", "extra reassurance"),
      ],
      plainLanguageVersion: "Your payment did not work. Please check your card details or try another card.",
      accessibilityVersion: "Payment error: your card could not be charged. Review your card number and expiry date, or choose a different payment method.",
      rationale: [
        "Explains what happened (card not processed) and gives two concrete next steps.",
        "Explicitly states no charge was made where true, to reduce anxiety about duplicate charges.",
      ],
      riskyWording: ["Avoid technical processor error codes in user-facing copy.", "Never guess or state a specific reason (e.g. 'insufficient funds') unless the system can confirm it — an incorrect guess erodes trust."],
    };
  }

  return {
    recommended: variation(
      "Recommended",
      "We couldn't save your changes. Check your connection and try again.",
      `${brandTone(project)}, specific and actionable`
    ),
    alternatives: [
      variation("Shorter alternative", "Save failed. Try again.", "compact"),
      variation("Diagnostic alternative", "We couldn't save your changes — your connection may have dropped. Try again in a moment.", "more explanatory"),
    ],
    plainLanguageVersion: "Something did not save. Please try again.",
    accessibilityVersion: "Error: your changes were not saved. Check your internet connection and try again.",
    rationale: [
      "Explains what happened and gives a concrete next step rather than a vague failure message.",
      "Avoids blaming the user for the failure.",
    ],
    riskyWording: ["Avoid 'Something went wrong' unless no more specific information is available.", "Avoid technical jargon like 'Error 500' in user-facing text."],
  };
}

function buildEmptyStateCopy(project: Project, promptText: string): CopyScenario {
  const t = promptText.toLowerCase();
  const isSearch = /search|filter|no matching|no results/.test(t);

  if (isSearch) {
    return {
      recommended: variation(
        "Recommended",
        "No products match those filters yet. Try removing one, like the delivery timing filter.",
        `${brandTone(project)}, helpful`
      ),
      alternatives: [
        variation("Shorter alternative", "No matches. Try adjusting your filters.", "compact"),
        variation("Suggestion-forward alternative", "Nothing matches right now — here's what's popular near you instead:", "redirects to alternative content"),
      ],
      plainLanguageVersion: "No products found. Try changing your search or filters.",
      rationale: [
        "Names a specific filter to remove rather than a generic 'try again', directly addressing the finding that filter combinations sometimes return zero results with no explanation.",
        "Offering an alternative (popular items) keeps the user engaged instead of hitting a dead end.",
      ],
      riskyWording: ["Avoid implying the user made a mistake; filter combinations are a normal, expected interaction."],
      surroundingMicrocopy: [{ label: "Secondary action", text: "Clear all filters" }],
    };
  }

  return {
    recommended: variation(
      "Recommended",
      "Nothing here yet. Once you start shopping, your basket will show up here.",
      `${brandTone(project)}, warm`
    ),
    alternatives: [
      variation("Shorter alternative", "Your basket is empty.", "compact"),
      variation("Action-forward alternative", "Your basket is empty. Browse today's fresh picks to get started.", "includes a next step"),
    ],
    plainLanguageVersion: "There is nothing here yet.",
    rationale: ["Frames the empty state as a natural starting point rather than an error, matching a warm, practical brand voice.", "Provides a clear next action instead of leaving the user at a dead end."],
    riskyWording: ["Avoid overly cute or jokey copy that can feel dismissive of a task the user is trying to complete."],
    surroundingMicrocopy: [{ label: "Primary action", text: "Browse fresh picks" }],
  };
}

function buildGenericCopy(project: Project, elementType: string): CopyScenario {
  const tone = brandTone(project);
  const base = `Clear, ${tone.toLowerCase()} copy for this ${elementType}, written for ${project.brief.targetAudience || "the target user"}.`;
  return {
    recommended: variation("Recommended", base, tone),
    alternatives: [
      variation("Shorter alternative", `A more concise version of the ${elementType} copy.`, "compact"),
      variation("Warmer alternative", `A friendlier phrasing of the ${elementType} copy, leaning into ${tone.toLowerCase()}.`, "warm"),
    ],
    plainLanguageVersion: `A plain-language version of the ${elementType} copy.`,
    rationale: [
      `Matches the project's stated brand voice: ${tone}.`,
      "Written for the specific element type rather than generic placeholder text.",
    ],
    riskyWording: ["Avoid generic marketing language that doesn't map to a concrete user benefit."],
  };
}

export function generateUiCopy(project: Project, promptText: string, existingCopy?: string): UiCopyResult {
  const elementType = pickElementType(promptText);
  const charLimit = extractCharLimit(promptText);

  let scenario: CopyScenario;
  if (elementType === "button") scenario = buildButtonCopy(project, promptText + " " + (existingCopy ?? ""));
  else if (elementType === "error state" || elementType === "validation message")
    scenario = buildErrorCopy(project, promptText);
  else if (elementType === "empty state") scenario = buildEmptyStateCopy(project, promptText);
  else scenario = buildGenericCopy(project, elementType);

  if (charLimit) {
    scenario.rationale.push(
      `Character limit of ${charLimit} was requested — recommended variation is ${scenario.recommended.charCount} characters; alternatives are provided at varying lengths.`
    );
  }

  if (existingCopy && existingCopy.trim().length > 0) {
    scenario.rationale.unshift(
      `Improved from the existing copy: "${existingCopy.trim().slice(0, 80)}${existingCopy.length > 80 ? "…" : ""}" — made the action/outcome more specific.`
    );
  }

  return {
    elementType,
    recommended: scenario.recommended,
    alternatives: scenario.alternatives,
    plainLanguageVersion: scenario.plainLanguageVersion,
    accessibilityVersion: scenario.accessibilityVersion,
    rationale: scenario.rationale,
    riskyWording: scenario.riskyWording,
    surroundingMicrocopy: scenario.surroundingMicrocopy,
  };
}
