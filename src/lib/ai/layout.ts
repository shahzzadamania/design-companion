import { LayoutBrainstormResult, LayoutConcept, Project } from "../types";
import { makeId } from "../utils";
import { pickFocusArea } from "./keywords";

interface FocusTemplate {
  pageHierarchy: string[];
  primaryPath: string[];
  informationArchitecture: string[];
  concepts: Omit<LayoutConcept, "id">[];
  recommendedModules: string[];
  desktopConsiderations: string[];
  mobileConsiderations: string[];
  states: { state: string; guidance: string }[];
  tradeoffs: string[];
  validationQuestions: string[];
}

const TEMPLATES: Record<string, (p: Project) => FocusTemplate> = {
  checkout: (p) => ({
    pageHierarchy: [
      "Basket review",
      "Delivery slot confirmation",
      "Payment details",
      "Order review and place order",
      "Order confirmation",
    ],
    primaryPath: [
      "Review basket",
      "Confirm delivery slot (surfaced earlier in the journey, re-confirmed here)",
      "Enter/confirm payment method",
      "Review full order summary",
      "Place order",
    ],
    informationArchitecture: [
      "Group basket contents by producer to reinforce trust and enable partial substitutions.",
      "Keep delivery slot and minimum-order status persistently visible, not buried in a summary line.",
      "Separate 'what you're paying for' (items, delivery fee, taxes) from 'how you're paying' (payment method) as distinct steps or clearly divided sections.",
    ],
    concepts: [
      {
        name: "Single-Page Checkout Ladder",
        summary: "One scrollable page with basket, delivery, and payment as clearly separated, sequential sections.",
        bestUseCase: `Best for ${p.brief.targetAudience || "time-constrained users"} who want to see the whole picture before committing, and for a small engineering team that can't build a multi-step router flow this quarter.`,
        moduleStack: ["Sticky order summary card", "Basket line items grouped by producer", "Delivery slot picker", "Payment form", "Place order CTA bar"],
        wireframe: [
          "[Top bar: step context + back link]",
          "[Basket summary — grouped by producer, editable quantities]",
          "[Delivery slot section — selected slot + change link]",
          "[Payment method section]",
          "[Order total breakdown]",
          "[Sticky footer: Place order CTA]",
        ],
        ctaPlacement: "Sticky footer bar so 'Place order' stays reachable regardless of scroll position.",
        risks: ["Long page may feel heavy on small screens if sections aren't collapsible.", "Requires careful focus management for accessibility when sections expand/collapse."],
        whyItWorks: "Reduces the chance of a late surprise (like a minimum-order block) by keeping every cost and constraint visible at once, directly addressing the abandonment problem.",
      },
      {
        name: "Guided Step Checkout",
        summary: "A classic 3-step wizard: Delivery -> Payment -> Review, with a persistent progress indicator.",
        bestUseCase: "Best when the team wants to reduce cognitive load per screen and can invest slightly more engineering time in step routing and state persistence.",
        moduleStack: ["Step progress indicator", "Delivery slot step", "Payment step", "Review & confirm step"],
        wireframe: [
          "[Progress: Delivery > Payment > Review]",
          "[Step content card]",
          "[Order summary sidebar (desktop) / collapsible drawer (mobile)]",
          "[Back / Continue actions]",
        ],
        ctaPlacement: "Primary action bottom-right of the step card on desktop; full-width sticky bottom button on mobile.",
        risks: ["More engineering effort to build and maintain than a single page, which conflicts with the stated limited capacity for major checkout changes.", "Users may lose visibility of total cost while deep in a step."],
        whyItWorks: "Clear steps reduce overwhelm, but this concept carries more delivery risk given the team's current constraints — flag before committing.",
      },
      {
        name: "Summary-First Checkout",
        summary: "Leads with a full cost + delivery summary card, then expands into editable detail only on demand.",
        bestUseCase: "Best for returning users who mostly want to confirm and pay quickly without re-reviewing every detail.",
        moduleStack: ["Collapsed order summary (default expanded on first order)", "Expandable delivery detail", "Expandable payment detail", "Place order CTA"],
        wireframe: [
          "[Order summary card: total, delivery window, minimum-order status]",
          "[Expand: Delivery details]",
          "[Expand: Payment details]",
          "[Place order CTA]",
        ],
        ctaPlacement: "Directly beneath the summary card, always visible without scrolling on desktop.",
        risks: ["First-time users may need more guidance than a collapsed summary provides.", "Requires a clear visual cue that sections are expandable."],
        whyItWorks: "Fastest path to completion for repeat purchases, which supports the business goal of increasing repeat purchase rate.",
      },
    ],
    recommendedModules: ["Persistent order summary", "Delivery slot status chip", "Minimum-order progress indicator", "Producer-grouped basket list", "Trust/reassurance microcopy near payment"],
    desktopConsiderations: ["Use a two-column layout: content left, sticky summary right.", "Keep the CTA within the initial viewport where possible."],
    mobileConsiderations: ["Collapse the summary into a drawer accessible via a persistent bottom bar.", "Avoid multi-column layouts; stack sections vertically with clear dividers."],
    states: [
      { state: "Empty", guidance: "If the basket is empty, redirect to discovery with a clear message rather than showing an empty checkout shell." },
      { state: "Loading", guidance: "Use skeleton rows for basket items and a disabled CTA with a spinner label ('Placing your order...') rather than a blank screen." },
      { state: "Success", guidance: "Confirm delivery window, order number, and producer names immediately, matching the reassurance seen in current confirmation screens." },
      { state: "Error", guidance: "Be specific: distinguish a payment failure, an expired delivery slot, and a stock change, each with a distinct message and recovery action — never a generic 'Something went wrong'." },
      { state: "Edge case: slot expires mid-checkout", guidance: "Detect and surface immediately with an inline banner offering the next available slot, rather than failing silently at submission." },
    ],
    tradeoffs: [
      "Single-Page Checkout Ladder ships fastest within current constraints but risks feeling dense without careful spacing.",
      "Guided Step Checkout is the most conventional pattern for new users but costs more engineering time than the team currently has for checkout work.",
      "Summary-First Checkout optimizes for return visits but needs a first-order variant so new users aren't confused by collapsed sections.",
    ],
    validationQuestions: [
      "Does surfacing delivery slot status earlier actually reduce abandonment, or does it just move the drop-off point earlier?",
      "Do users understand producer-grouped baskets, or does grouping add confusion versus a flat list?",
      "Is a $35-style minimum order threshold clear enough as a progress bar, or does it need an explicit dollar amount and explanation of why it exists?",
    ],
  }),
  delivery: (p) => ({
    pageHierarchy: ["Postcode/availability check", "Product listing with availability badges", "Delivery slot selection", "Basket with delivery summary"],
    primaryPath: ["Confirm delivery postcode", "Browse only deliverable products (or see clearly marked unavailable items)", "Select a delivery slot early", "Proceed to basket with delivery locked in"],
    informationArchitecture: [
      "Treat postcode/availability confirmation as a first-class step, not a side effect of checkout.",
      "Persist the confirmed postcode and delivery zone in a visible, editable location (e.g. header chip) throughout the session.",
      "Surface delivery slot options as early as the product listing, not only at checkout.",
    ],
    concepts: [
      {
        name: "Availability-First Landing",
        summary: "Prompts for postcode before showing the catalog, then filters listings to what's genuinely deliverable.",
        bestUseCase: `Best for new users in ${p.brief.targetAudience || "the primary segment"} who need certainty before investing time browsing.`,
        moduleStack: ["Postcode entry module", "Delivery zone confirmation banner", "Filtered product grid", "Header location chip"],
        wireframe: ["[Postcode entry: 'Check what's available near you']", "[Confirmation banner: zone + earliest delivery window]", "[Header: editable location chip persists]", "[Product grid — only deliverable items, or availability badge]", "[Footer]"],
        ctaPlacement: "Primary CTA on the postcode entry itself ('Check availability'); after that, browsing has no blocking CTA.",
        risks: ["Adds a step before any product is visible, which could increase early bounce if not designed to feel fast.", "Requires reliable postcode-to-zone data."],
        whyItWorks: "Directly removes the core problem: users won't discover undeliverable products only to be disappointed later.",
      },
      {
        name: "Inline Availability Badging",
        summary: "Skips a gate; instead marks every product card with a clear deliverable / not-deliverable-to-you badge once a postcode is known.",
        bestUseCase: "Best when the team wants to preserve open browsing (good for discovery and SEO-like exploration) while still being transparent.",
        moduleStack: ["Optional postcode prompt banner (dismissible)", "Availability badge on product card", "Sticky 'set your location' prompt if not yet provided"],
        wireframe: ["[Top banner: 'Set your delivery postcode for accurate availability' + dismiss]", "[Product grid with per-card availability badge]", "[Sticky mobile prompt if postcode unset]"],
        ctaPlacement: "Non-blocking banner CTA, plus a small persistent 'Set location' link in the header.",
        risks: ["Users who dismiss the banner and skip setting a postcode may still hit the same late-discovery problem.", "Badge must be readable without relying on color alone for accessibility."],
        whyItWorks: "Preserves the ability to browse freely (good for casual discovery of a locally-rooted brand) while still being transparent about availability.",
      },
      {
        name: "Slot-Led Browsing",
        summary: "Leads with delivery slot selection as a first-class filter, similar to how travel sites lead with dates.",
        bestUseCase: "Best for returning users who already know they want to schedule a specific delivery window.",
        moduleStack: ["Slot picker as a top filter bar", "Product grid scoped to items deliverable in that slot", "Slot summary chip"],
        wireframe: ["[Top filter bar: Delivery slot selector]", "[Product grid scoped to slot]", "[Sticky slot summary]"],
        ctaPlacement: "Slot selector itself acts as the primary action before any product browsing.",
        risks: ["May feel like overkill for new users who don't yet have a slot preference.", "Adds complexity if slot inventory changes frequently."],
        whyItWorks: "For repeat buyers, this shortens the path from intent to checkout and reduces the risk of a slot disappearing mid-session.",
      },
    ],
    recommendedModules: ["Postcode/location chip", "Availability badge", "Delivery slot summary", "Change-location affordance"],
    desktopConsiderations: ["Keep the location chip visible in the persistent header across all pages.", "Use badges with both icon and text, not color alone."],
    mobileConsiderations: ["Collapse location controls into a single tappable chip to save header space.", "Avoid modal-only postcode entry that blocks back navigation."],
    states: [
      { state: "Empty", guidance: "If no products are deliverable to a postcode, say so clearly and suggest nearby alternatives or a waitlist, rather than showing an empty grid." },
      { state: "Loading", guidance: "Show a brief, honest loading state while checking availability rather than an indefinite spinner." },
      { state: "Success", guidance: "Confirm the delivery zone and earliest available window clearly once resolved." },
      { state: "Error", guidance: "If postcode validation fails, explain specifically ('We don't recognize that postcode format') and offer a retry, not a generic failure." },
    ],
    tradeoffs: [
      "Availability-First Landing is the most transparent but adds friction before any product is visible.",
      "Inline Availability Badging preserves open browsing but relies on users noticing and trusting badges.",
      "Slot-Led Browsing suits repeat buyers but may confuse first-time visitors unfamiliar with the product.",
    ],
    validationQuestions: [
      "How many users know their postcode intent before browsing versus browsing casually first?",
      "Do availability badges get noticed, or do users still add undeliverable items to basket?",
      "Is postcode-level delivery data reliably available in real time from the current backend?",
    ],
  }),
  basket: (p) => ({
    pageHierarchy: ["Basket overview", "Minimum-order progress", "Producer grouping", "Continue to checkout"],
    primaryPath: ["View basket contents", "See progress toward minimum order (if applicable)", "Adjust quantities or add more from suggested items", "Continue to checkout only when eligible"],
    informationArchitecture: [
      "Make the minimum-order threshold a first-class, always-visible element of the basket, not a checkout-time gate.",
      "Group items by producer so partial-order constraints (if any) are legible.",
      "Offer a clear, low-friction path to add more items when under the minimum.",
    ],
    concepts: [
      {
        name: "Progress-Bar Basket",
        summary: "A persistent progress bar at the top of the basket shows distance to the minimum order value.",
        bestUseCase: `Best for ${p.brief.targetAudience || "primary users"} who are price- and threshold-sensitive and want a clear, quantifiable target.`,
        moduleStack: ["Minimum-order progress bar", "Basket line items", "Suggested add-ons carousel", "Continue to checkout CTA (disabled/enabled based on threshold)"],
        wireframe: ["[Progress bar: '$8 more to reach the $35 minimum']", "[Basket line items, grouped by producer]", "[Suggested items to close the gap]", "[Continue to checkout CTA]"],
        ctaPlacement: "Bottom sticky CTA, disabled with an explanatory label until the minimum is met, rather than hidden.",
        risks: ["A disabled CTA can feel punitive if not paired with a clear, friendly explanation and suggestions.", "Progress bar math must update instantly on quantity changes to stay trustworthy."],
        whyItWorks: "Turns a late, frustrating checkout block into an early, actionable, and transparent nudge — directly addressing the stated usability finding.",
      },
      {
        name: "Threshold Banner Basket",
        summary: "A dismissible but re-appearing banner communicates the minimum order status without a persistent progress bar.",
        bestUseCase: "Best if the team wants a lighter-weight change with minimal new UI given limited engineering capacity for checkout work.",
        moduleStack: ["Threshold status banner", "Basket line items", "Continue to checkout CTA"],
        wireframe: ["[Banner: 'Add $8 more to meet the $35 minimum for delivery']", "[Basket line items]", "[Continue to checkout CTA]"],
        ctaPlacement: "Standard bottom CTA; banner sits above the line items and updates live.",
        risks: ["Less visually prominent than a progress bar, so it may be missed by users who skim.", "If dismissed, must reliably reappear when still under threshold."],
        whyItWorks: "Lower implementation cost than a full progress bar while still moving the disclosure earlier than checkout.",
      },
      {
        name: "Per-Producer Basket Groups",
        summary: "Organizes the basket by producer, showing minimum-order or delivery status per group where relevant.",
        bestUseCase: "Best if minimum-order rules end up being per-producer rather than store-wide (pending confirmation).",
        moduleStack: ["Producer group headers with mini-status", "Line items nested per producer", "Combined order summary"],
        wireframe: ["[Producer A group — status chip]", "[Producer A items]", "[Producer B group — status chip]", "[Producer B items]", "[Combined summary + CTA]"],
        ctaPlacement: "Single combined CTA at the bottom regardless of per-producer grouping.",
        risks: ["Adds visual complexity that may not be justified if the minimum is actually store-wide.", "Needs confirmation of the real business rule before committing engineering time."],
        whyItWorks: "Matches user mental models observed in testing, where some users wanted to order small amounts from multiple producers.",
      },
    ],
    recommendedModules: ["Minimum-order progress indicator", "Producer-grouped line items", "Suggested add-ons", "Undo-remove toast (already working well per feedback)"],
    desktopConsiderations: ["Keep the progress/threshold element visible without scrolling on a standard viewport.", "Use a two-column layout with suggestions alongside the basket list."],
    mobileConsiderations: ["Stack the progress indicator directly under the page header so it's the first thing seen.", "Keep suggested add-ons in a horizontally scrollable row to save vertical space."],
    states: [
      { state: "Empty", guidance: "Show a friendly empty basket state with a link back to discovery and perhaps recently viewed items, not just blank space." },
      { state: "Loading", guidance: "Use skeleton line items while basket totals recalculate." },
      { state: "Success (threshold met)", guidance: "Positively reinforce that the minimum is met, e.g. a small checkmark on the progress element." },
      { state: "Error", guidance: "If an item becomes unavailable while in basket, flag it inline with a specific reason and a one-tap remove or swap action." },
    ],
    tradeoffs: [
      "Progress-Bar Basket is the most transparent but requires the most new UI work.",
      "Threshold Banner Basket is cheaper to build but easier to miss.",
      "Per-Producer Basket Groups only make sense once the actual minimum-order business rule is confirmed.",
    ],
    validationQuestions: [
      "Is the minimum order value fixed store-wide or does it vary by delivery zone or producer? (currently an open question)",
      "Do disabled checkout CTAs paired with explanations reduce frustration versus simply not showing the option?",
      "Would users prefer the minimum threshold shown earlier, e.g. on the product page itself?",
    ],
  }),
  discovery: (p) => ({
    pageHierarchy: ["Homepage / landing", "Category or filtered listing", "Search results", "Product detail"],
    primaryPath: ["Land on homepage or category", "Apply filters relevant to their need", "Scan results with confidence signals visible", "Open a product detail page"],
    informationArchitecture: [
      "Use filter labels that map to real user intent (e.g. delivery timing) rather than only product attributes.",
      "Surface confidence signals (producer name, freshness, certification) directly on listing cards, not only on detail pages.",
      "Make zero-result and narrow-result states explain why, rather than showing a blank grid.",
    ],
    concepts: [
      {
        name: "Confidence-Card Grid",
        summary: "A standard grid layout where every product card foregrounds producer identity and freshness alongside price and photo.",
        bestUseCase: `Best for building trust with ${p.brief.targetAudience || "new users"} who are unfamiliar with lesser-known local producers.`,
        moduleStack: ["Filter bar", "Product card with producer name + freshness badge", "Sort control", "Pagination or infinite scroll"],
        wireframe: ["[Top navigation]", "[Filter bar: category, dietary, delivery timing]", "[Product grid: photo, name, producer, freshness badge, price]", "[Load more]"],
        ctaPlacement: "Primary action is tapping into a product card; a secondary 'Add to basket' quick-action can live on the card itself for repeat buyers.",
        risks: ["Adding more information per card increases visual density; needs careful hierarchy so price and photo still lead.", "Freshness data must be accurate and current to avoid eroding trust."],
        whyItWorks: "Directly answers the feedback that users want more confidence signals about producers and freshness before purchasing.",
      },
      {
        name: "Intent-Based Filter Rail",
        summary: "A left-rail (desktop) or expandable sheet (mobile) filter system organized by user intent rather than raw attributes.",
        bestUseCase: "Best for users doing a specific task, e.g. 'what can I get delivered tomorrow' rather than open browsing.",
        moduleStack: ["Intent filter rail (Delivery timing, Dietary, Category, Price)", "Applied-filter chips", "Result grid", "Clear zero-result guidance"],
        wireframe: ["[Left rail: filters grouped by intent]", "[Applied filter chips row]", "[Result grid]", "[Zero-result message with suggestions if filters conflict]"],
        ctaPlacement: "Filters apply live without a separate 'Apply' click on desktop; mobile uses an explicit 'Show results' action in the filter sheet.",
        risks: ["Reorganizing filters by intent requires content/labeling work, not just layout change.", "Needs clear empty-state handling when filter combinations return nothing."],
        whyItWorks: "Addresses the recurring finding that filter labels are too broad and unclear (e.g. 'Fresh' not indicating timing).",
      },
      {
        name: "Editorial Discovery Feed",
        summary: "A curated, story-driven feed (seasonal picks, producer spotlights) above a conventional grid.",
        bestUseCase: "Best for reinforcing the locally-rooted, warm brand voice and encouraging exploration beyond a transactional grid.",
        moduleStack: ["Producer spotlight module", "Seasonal picks carousel", "Standard filterable grid below"],
        wireframe: ["[Producer spotlight banner]", "[Seasonal picks carousel]", "[Standard filter bar + grid]"],
        ctaPlacement: "Spotlight and carousel modules link into filtered views; grid retains standard add-to-basket actions.",
        risks: ["Editorial content requires ongoing content operations effort, which may exceed current team capacity.", "Should not push essential filtering below the fold."],
        whyItWorks: "Reinforces brand differentiation (locally rooted, transparent) which supports trust-building alongside functional discovery.",
      },
    ],
    recommendedModules: ["Producer/freshness badge", "Intent-based filter rail", "Zero-result guidance module", "Sort control"],
    desktopConsiderations: ["Use a persistent left filter rail rather than a modal, to keep context visible while adjusting filters.", "Grid can comfortably show 3-4 columns at common desktop widths."],
    mobileConsiderations: ["Move filters into a bottom sheet triggered by a visible 'Filters' button with an active-count badge.", "Reduce grid to 1-2 columns with larger touch targets."],
    states: [
      { state: "Empty (zero filter results)", guidance: "Explain which filters conflict and offer to remove the most restrictive one, rather than a blank 'No results' message." },
      { state: "Loading", guidance: "Use skeleton cards matching the final card layout to avoid layout shift." },
      { state: "Success", guidance: "Confirm result count and active filters clearly at the top of the grid." },
      { state: "Error", guidance: "If search/filtering fails technically, distinguish that from a genuine zero-result state with a specific retry message." },
    ],
    tradeoffs: [
      "Confidence-Card Grid is the safest, most broadly useful improvement but increases card density.",
      "Intent-Based Filter Rail best solves the labeling confusion but needs content/taxonomy work beyond layout.",
      "Editorial Discovery Feed strengthens brand but adds content-ops overhead the small team may not currently support.",
    ],
    validationQuestions: [
      "Which filter labels do users misinterpret most often, beyond 'Fresh'?",
      "Do producer/freshness badges measurably increase add-to-basket rate, or just page dwell time?",
      "Is there capacity to maintain editorial content, or should that be deferred to a later phase?",
    ],
  }),
};

function genericTemplate(p: Project, focus: string): FocusTemplate {
  const product = p.brief.productOrFeature || "the product";
  const audience = p.brief.targetAudience || "the target audience";
  return {
    pageHierarchy: ["Entry point", "Primary task area", "Supporting detail or confirmation", "Completion state"],
    primaryPath: [`Understand ${product}`, "Complete the primary task", "Review confirmation or result"],
    informationArchitecture: [
      `Lead with the primary task relevant to "${focus}" rather than secondary navigation.`,
      "Keep supporting detail one level deep so users aren't forced through unnecessary steps.",
      "Reflect the brand voice in section framing, not just body copy.",
    ],
    concepts: [
      {
        name: "Task-Led Layout",
        summary: `A focused layout that puts the primary task for "${focus}" at the top, ahead of any secondary content.`,
        bestUseCase: `Best for ${audience} who arrive with a specific intent related to ${focus}.`,
        moduleStack: ["Primary task module", "Supporting context panel", "Confirmation or result module"],
        wireframe: ["[Top navigation]", "[Primary task module]", "[Supporting context]", "[Confirmation / result]", "[Footer]"],
        ctaPlacement: "Primary CTA directly beneath the task module, always in the initial viewport.",
        risks: ["May feel sparse if supporting content isn't well curated."],
        whyItWorks: `Matches the stated user goal: "${p.brief.userGoal || "complete the task efficiently"}".`,
      },
      {
        name: "Guided Multi-Step Layout",
        summary: "Breaks the task into clear sequential steps with a visible progress indicator.",
        bestUseCase: "Best when the task has several distinct decision points that benefit from being separated.",
        moduleStack: ["Step indicator", "Step content card", "Navigation controls"],
        wireframe: ["[Step indicator]", "[Step content]", "[Back / Continue]"],
        ctaPlacement: "Bottom of each step card, consistently positioned across steps.",
        risks: ["More engineering effort than a single-page layout.", "Needs state persistence across steps."],
        whyItWorks: "Reduces cognitive load by chunking a complex task into manageable pieces.",
      },
      {
        name: "Overview-First Layout",
        summary: "Leads with a summary/overview module that expands into detail on demand.",
        bestUseCase: "Best for returning users who mostly want to confirm rather than re-learn the flow.",
        moduleStack: ["Overview summary card", "Expandable detail sections", "Primary action"],
        wireframe: ["[Overview summary]", "[Expandable detail 1]", "[Expandable detail 2]", "[Primary action]"],
        ctaPlacement: "Directly below the overview summary, visible without scrolling.",
        risks: ["First-time users may need more scaffolding than a collapsed summary provides."],
        whyItWorks: "Speeds up repeat interactions, supporting the stated business goal.",
      },
    ],
    recommendedModules: ["Primary task module", "Contextual help or reassurance copy", "Clear confirmation module"],
    desktopConsiderations: ["Use available width for supporting context alongside the primary task, not just below it."],
    mobileConsiderations: ["Stack all modules vertically and keep the primary CTA reachable via a sticky footer if the page scrolls."],
    states: [
      { state: "Empty", guidance: "Explain what the user should do first rather than showing a blank module." },
      { state: "Loading", guidance: "Use skeletons that match final content shape." },
      { state: "Success", guidance: "Confirm what happened in specific terms." },
      { state: "Error", guidance: "State what went wrong and what the user can do next, avoiding vague messages." },
    ],
    tradeoffs: [
      "Task-Led Layout ships fastest but assumes the task is simple enough for a single view.",
      "Guided Multi-Step Layout suits complex tasks but costs more to build and maintain.",
      "Overview-First Layout speeds up repeat use but needs a first-time variant.",
    ],
    validationQuestions: [
      `What specifically causes hesitation for ${audience} in this flow today?`,
      "Which layout best matches existing navigation patterns elsewhere in the product?",
    ],
  };
}

export function generateLayoutBrainstorm(project: Project, promptText: string): LayoutBrainstormResult {
  const focus = pickFocusArea(promptText);
  const templateFn = TEMPLATES[focus];
  const tpl = templateFn ? templateFn(project) : genericTemplate(project, focus);

  const a11yBase = project.brief.accessibilityRequirements || "General WCAG-aware guidance";
  const accessibilityConsiderations = [
    `${a11yBase} — ensure all interactive modules described above have visible focus states and are keyboard operable.`,
    "Do not rely on color alone to communicate availability, status, or errors; pair color with icon and text.",
    "Ensure touch targets meet a minimum of 44x44px on mobile layouts.",
    "Use semantic headings for each module so screen reader users can navigate the page structure.",
  ];

  return {
    pageHierarchy: tpl.pageHierarchy,
    primaryPath: tpl.primaryPath,
    informationArchitecture: tpl.informationArchitecture,
    concepts: tpl.concepts.map((c) => ({ ...c, id: makeId("concept") })),
    recommendedModules: tpl.recommendedModules,
    desktopConsiderations: tpl.desktopConsiderations,
    mobileConsiderations: tpl.mobileConsiderations,
    states: tpl.states,
    accessibilityConsiderations,
    tradeoffs: tpl.tradeoffs,
    validationQuestions: tpl.validationQuestions,
  };
}

export function conceptToMarkdown(concept: LayoutConcept): string {
  const lines = [
    `### ${concept.name}`,
    "",
    concept.summary,
    "",
    "```",
    ...concept.wireframe,
    "```",
    "",
    `**Best use case:** ${concept.bestUseCase}`,
    `**Module stack:** ${concept.moduleStack.join(", ")}`,
    `**CTA placement:** ${concept.ctaPlacement}`,
    `**Why it may work:** ${concept.whyItWorks}`,
    `**Risks:** ${concept.risks.join("; ")}`,
  ];
  return lines.join("\n");
}
