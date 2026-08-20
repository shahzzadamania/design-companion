import {
  FeedbackRecord,
  KnowledgeBase,
  KnowledgeBaseEntry,
  Project,
  ProjectBrief,
  SourceFile,
} from "./types";
import { makeId } from "./utils";

export const DEMO_PROJECT_ID = "mesa-market-demo";

export const DEMO_BRIEF: ProjectBrief = {
  projectName: "Mesa Market",
  productOrFeature: "A mobile-first marketplace for independent food producers and local buyers",
  industry: "Local commerce / food marketplace",
  targetAudience:
    "Urban professionals aged 25-45 who want high-quality, locally sourced food with convenient delivery",
  businessGoal: "Increase first-order conversion and repeat purchase rate",
  userGoal:
    "Discover trusted local products, understand delivery availability, and complete checkout quickly",
  platform: "responsive web",
  stage: "usability testing",
  brandVoice: "Warm, transparent, confident, locally rooted, practical",
  accessibilityRequirements: "WCAG 2.1 AA-aware content and interaction guidance",
  constraints:
    "Small product team (2 designers, 4 engineers), existing component library must be reused, limited engineering capacity for major checkout changes this quarter",
  designSystemNotes:
    "Uses an internal library called 'Harvest UI': rounded 8px corners, a warm neutral palette, one accent green (#2F7A4D), Inter typeface. Components: Button, Card, Badge, Tabs, Modal, Toast.",
  competitors: "Farmdrop (defunct), Farmbox Direct, local co-op apps, generic grocery delivery apps",
  problemStatement:
    "Users are interested in products but abandon the purchase journey after uncertainty about delivery times, minimum basket value, and product availability in their postcode.",
  successCriteria:
    "Reduce checkout abandonment by 20%, increase basket-to-checkout completion rate, improve post-purchase satisfaction score for delivery clarity",
};

function entry(text: string, source: string, confidence: KnowledgeBaseEntry["confidence"] = "explicit"): KnowledgeBaseEntry {
  return {
    id: makeId("kbe"),
    text,
    confidence,
    source,
    createdAt: "2026-07-08T09:00:00.000Z",
  };
}

export function buildDemoKnowledgeBase(): KnowledgeBase {
  return {
    productOverview: [
      entry(
        "Mesa Market is a mobile-first marketplace connecting independent food producers with local buyers, offering scheduled delivery.",
        "Onboarding: Product or feature"
      ),
      entry(
        "Currently in usability testing and optimization stage, focused on the discovery-to-checkout journey.",
        "Onboarding: Project stage"
      ),
      entry(
        "Informal, unverified internal scan of comparable delivery apps suggests delivery windows and order minimums are often disclosed late in checkout rather than during browsing - a possible transparency differentiator, not a confirmed competitive fact.",
        "Onboarding: Competitors",
        "inferred"
      ),
    ],
    audiencePersonas: [
      entry(
        "Primary audience: urban professionals aged 25-45 who want high-quality, locally sourced food with convenient delivery.",
        "Onboarding: Target audience"
      ),
      entry(
        "Secondary audience: independent farms and small food producers who list products on the platform.",
        "Session note: 2026-07-15"
      ),
      entry(
        "Primary persona likely values transparency and convenience over lowest price, and is time-constrained during the week.",
        "Inferred from problem statement and brand voice",
        "inferred"
      ),
      entry(
        "Returning users show interest in reordering past baskets and tracking which producer they bought from previously.",
        "Feedback synthesis: recurring theme"
      ),
    ],
    jobsToBeDone: [
      entry(
        "When I want fresh, local food without a farmers' market trip, I want to browse trusted producers online, so I can order confidently and get it delivered on time.",
        "Inferred from user goal and problem statement",
        "inferred"
      ),
      entry(
        "When I'm deciding whether to check out, I want to know delivery timing and minimum order value upfront, so I don't waste time building a basket I can't complete.",
        "Session note: 2026-07-15"
      ),
      entry(
        "When I've ordered before, I want to quickly reorder a past basket, so I don't have to re-browse for items I already trust.",
        "Upload: customer-support-themes.txt",
        "inferred"
      ),
    ],
    userProblems: [
      entry(
        "Users are interested in products but abandon the purchase journey after uncertainty about delivery times, minimum basket value, and product availability.",
        "Onboarding: Problem statement"
      ),
      entry(
        "Delivery information is often discovered too late in the flow, typically at checkout.",
        "Feedback synthesis: recurring theme"
      ),
      entry(
        "Users are unsure whether items are available for delivery to their postcode before adding them to basket.",
        "Feedback synthesis: recurring theme"
      ),
      entry(
        "Some users hesitate at payment because the order total isn't clearly confirmed as final before entering card details.",
        "Feedback synthesis: recurring theme"
      ),
      entry(
        "Support inbox mentions customers asking about return or freshness-guarantee policy more often than any other post-purchase topic.",
        "Upload: customer-support-themes.txt"
      ),
    ],
    businessObjectives: [
      entry("Increase first-order conversion rate.", "Onboarding: Business goal"),
      entry("Increase repeat purchase rate.", "Onboarding: Business goal"),
      entry(
        "Reduce checkout abandonment by 20% and improve post-purchase satisfaction with delivery clarity.",
        "Onboarding: Success criteria"
      ),
    ],
    userGoals: [
      entry(
        "Discover trusted local products, understand delivery availability, and complete checkout quickly.",
        "Onboarding: User goal"
      ),
      entry(
        "Reorder a trusted basket quickly without re-verifying every item from scratch.",
        "Feedback synthesis: recurring theme",
        "inferred"
      ),
    ],
    brandVoice: [
      entry(
        "Warm, transparent, confident, locally rooted, practical. Avoid corporate or generic marketing tone.",
        "Onboarding: Brand voice"
      ),
    ],
    uxAccessibility: [
      entry("WCAG 2.1 AA-aware content and interaction guidance is required across the product.", "Onboarding: Accessibility requirements"),
      entry(
        "Delivery and availability information should not rely on color alone to communicate status.",
        "Inferred from accessibility requirement",
        "inferred"
      ),
      entry(
        "Error and validation messages should name the specific cause and next step rather than using generic failure language.",
        "Feedback synthesis: recurring theme"
      ),
    ],
    platformConstraints: [
      entry("Responsive web, mobile-first priority.", "Onboarding: Platform"),
      entry(
        "Small product team: 2 designers, 4 engineers. Limited engineering capacity for major checkout changes this quarter.",
        "Onboarding: Constraints"
      ),
      entry("Must reuse the existing component library rather than introduce new UI patterns.", "Onboarding: Constraints"),
    ],
    designSystem: [
      entry(
        "Internal library 'Harvest UI': rounded 8px corners, warm neutral palette, one accent green (#2F7A4D), Inter typeface. Components: Button, Card, Badge, Tabs, Modal, Toast.",
        "Onboarding: Design-system notes"
      ),
      entry(
        "Existing Toast component already supports an 'undo' action pattern - reused successfully for basket item removal per usability feedback.",
        "Upload: stakeholder-constraint-note.md"
      ),
    ],
    sourceFiles: [
      entry(
        "usability-notes-round3.csv indexed as reference: 18 synthetic usability feedback records from the third testing round (part of 30 total records collected across all rounds).",
        "Upload: usability-notes-round3.csv"
      ),
      entry(
        "checkout-flow-screenshot.png indexed as reference, annotated: 'This is the checkout screen where users abandon after selecting a delivery slot.'",
        "Upload: checkout-flow-screenshot.png"
      ),
      entry(
        "product-brief-excerpt.txt indexed with full text: original one-page brief describing the marketplace concept and initial success metrics.",
        "Upload: product-brief-excerpt.txt"
      ),
      entry(
        "customer-support-themes.txt indexed with full text: recurring post-purchase support themes, most notably return/freshness-guarantee questions and reorder requests.",
        "Upload: customer-support-themes.txt"
      ),
      entry(
        "stakeholder-constraint-note.md indexed with full text: engineering lead's note on which existing components can be reused this quarter.",
        "Upload: stakeholder-constraint-note.md"
      ),
    ],
    assumptions: [
      entry(
        "Assuming most first-time users arrive via search or social referral rather than direct navigation.",
        "Inferred - not yet confirmed",
        "inferred"
      ),
      entry(
        "Assuming the minimum order value is a fixed store-wide threshold rather than variable per producer.",
        "Inferred from feedback notes",
        "inferred"
      ),
      entry(
        "Assuming users expect a return or freshness-guarantee policy similar to other grocery delivery apps, even though none is currently published.",
        "Upload: customer-support-themes.txt",
        "inferred"
      ),
    ],
    openQuestions: [
      entry("What is the actual minimum order value, and does it vary by delivery zone?", "Session note: 2026-07-15", "missing"),
      entry("Is postcode-level delivery availability data available before add-to-basket, technically?", "Session note: 2026-07-15", "missing"),
      entry("Do we have quantitative funnel data to corroborate the qualitative usability findings?", "Open question", "missing"),
      entry("Do we have a return or freshness-guarantee policy, and if not, should one be created before we promise one in the UI?", "Upload: customer-support-themes.txt", "missing"),
      entry("Is a 'save basket for later' feature already planned, or does it need to be scoped from scratch?", "Session note: 2026-07-15", "missing"),
    ],
  };
}

export function buildDemoSourceFiles(): SourceFile[] {
  return [
    {
      id: makeId("file"),
      name: "usability-notes-round3.csv",
      kind: "csv",
      sizeLabel: "12 KB",
      description: "18 synthetic usability feedback records from the third testing round (part of 30 total records collected across all rounds).",
      addedAt: "2026-07-15T10:00:00.000Z",
    },
    {
      id: makeId("file"),
      name: "checkout-flow-screenshot.png",
      kind: "image",
      sizeLabel: "480 KB",
      description: "Checkout screen reference.",
      annotation: "This is the checkout screen where users abandon after selecting a delivery slot.",
      addedAt: "2026-07-15T10:05:00.000Z",
    },
    {
      id: makeId("file"),
      name: "brand-voice-notes.md",
      kind: "markdown",
      sizeLabel: "3 KB",
      description: "Short brand voice reference distilled from marketing guidelines.",
      indexedContent:
        "# Brand voice\nWarm, transparent, confident, locally rooted, practical.\nAvoid: corporate jargon, urgency manipulation, over-promising delivery speed.\nPrefer: plain language, specific numbers over vague reassurance, crediting producers by name where possible.",
      addedAt: "2026-07-16T09:00:00.000Z",
    },
    {
      id: makeId("file"),
      name: "product-brief-excerpt.txt",
      kind: "txt",
      sizeLabel: "2 KB",
      description: "Original one-page product brief, fictional and self-created for this prototype.",
      indexedContent:
        "MESA MARKET - PRODUCT BRIEF (EXCERPT)\n\nConcept: A mobile-first marketplace connecting independent local food producers directly with nearby buyers, with scheduled delivery.\n\nWhy now: Buyers want food they can trust the origin of, without the time cost of visiting a farmers' market every week. Producers want a direct channel that doesn't require them to run their own delivery logistics.\n\nInitial success metrics (fictional, for this prototype only):\n- First-order conversion rate from product page to completed checkout\n- Repeat purchase rate within 30 days of first order\n- Post-purchase satisfaction score specifically on delivery clarity\n\nNot in scope for this phase: producer-side inventory tooling, loyalty/rewards programs, same-day delivery.",
      addedAt: "2026-07-09T09:00:00.000Z",
    },
    {
      id: makeId("file"),
      name: "customer-support-themes.txt",
      kind: "txt",
      sizeLabel: "2 KB",
      description: "Synthetic summary of recurring post-purchase support themes, self-created for this prototype.",
      indexedContent:
        "SUPPORT THEME SUMMARY (SYNTHETIC, LAST 30 DAYS)\n\n1. Return / freshness-guarantee questions - the most frequent theme. Customers ask what happens if an item arrives damaged or not fresh; no published policy exists today.\n2. Reorder requests - customers ask support to 'just reorder what I got last time' because they can't find a fast way to do it themselves.\n3. Delivery slot confusion - a smaller but recurring theme, customers asking why their selected slot changed or disappeared.\n4. Tipping questions - a few customers ask whether they should tip the delivery driver; no tipping flow exists in the product.\n\nNote: this is fabricated synthetic data created for this prototype and does not reflect any real support inbox.",
      addedAt: "2026-08-01T09:00:00.000Z",
    },
    {
      id: makeId("file"),
      name: "stakeholder-constraint-note.md",
      kind: "markdown",
      sizeLabel: "1 KB",
      description: "Fictional engineering-lead note on reusable components, self-created for this prototype.",
      indexedContent:
        "# Engineering note - component reuse for this quarter\n\nGiven limited capacity, please design within Harvest UI's existing components wherever possible:\n- Toast (already supports an 'undo' action - works well, per usability feedback)\n- Modal, Tabs, Badge, Card, Button\n\nNew components should be scoped as a separate proposal, not bundled into checkout-related work this quarter.",
      addedAt: "2026-07-20T09:00:00.000Z",
    },
  ];
}

interface RawFeedback {
  participantId: string;
  segment: string;
  task: string;
  severity: FeedbackRecord["severity"];
  observedBehavior: string;
  quote: string;
  outcome: FeedbackRecord["outcome"];
}

const RAW_FEEDBACK: RawFeedback[] = [
  {
    participantId: "P01",
    segment: "New user",
    task: "Product discovery",
    severity: "medium",
    observedBehavior:
      "Browsed the homepage for two minutes but could not tell which products were available for delivery to their area without clicking into each one.",
    quote: "I like the photos but I don't know if any of this actually ships to me.",
    outcome: "partial",
  },
  {
    participantId: "P02",
    segment: "Returning user",
    task: "Filtering",
    severity: "medium",
    observedBehavior:
      "Used the 'Fresh' filter expecting only same-day items, but results included next-week preorders.",
    quote: "'Fresh' doesn't really tell me when I'd get it.",
    outcome: "partial",
  },
  {
    participantId: "P03",
    segment: "New user",
    task: "Understanding product availability",
    severity: "high",
    observedBehavior:
      "Added three items to basket before discovering none were deliverable to their postcode, then abandoned the session.",
    quote: "Why did it let me add these if you can't even bring them to me?",
    outcome: "failure",
  },
  {
    participantId: "P04",
    segment: "New user",
    task: "Adding products to basket",
    severity: "low",
    observedBehavior: "Successfully added items and appreciated the quantity stepper, no confusion observed.",
    quote: "Basket adding felt normal, like any shop.",
    outcome: "success",
  },
  {
    participantId: "P05",
    segment: "Returning user",
    task: "Delivery slot selection",
    severity: "high",
    observedBehavior:
      "Could not find delivery slot options until reaching checkout, then found only two slots available a week out.",
    quote: "I wish I'd known delivery was a week away before I spent ten minutes shopping.",
    outcome: "failure",
  },
  {
    participantId: "P06",
    segment: "New user",
    task: "Minimum order value",
    severity: "high",
    observedBehavior:
      "Reached checkout with a $22 basket and was blocked by a $35 minimum shown for the first time on the checkout page.",
    quote: "Nobody told me there was a minimum until I was ready to pay.",
    outcome: "failure",
  },
  {
    participantId: "P07",
    segment: "Returning user",
    task: "Checkout",
    severity: "medium",
    observedBehavior: "Completed checkout but expressed uncertainty about whether substitutions were allowed.",
    quote: "I just hoped they wouldn't swap my order for something random.",
    outcome: "partial",
  },
  {
    participantId: "P08",
    segment: "New user",
    task: "Product discovery",
    severity: "low",
    observedBehavior: "Appreciated producer photos and short bios on product cards.",
    quote: "It's nice seeing the actual farm, makes it feel less like a random app.",
    outcome: "success",
  },
  {
    participantId: "P09",
    segment: "New user",
    task: "Filtering",
    severity: "medium",
    observedBehavior: "Tried filtering by 'Organic' and 'Local' together and got zero results with no explanation.",
    quote: "Zero results and no idea why, so I just gave up filtering.",
    outcome: "failure",
  },
  {
    participantId: "P10",
    segment: "Returning user",
    task: "Understanding product availability",
    severity: "high",
    observedBehavior:
      "Assumed all listed products were available everywhere; was surprised at checkout that two items were removed automatically as undeliverable.",
    quote: "It just quietly removed stuff from my order, that's kind of alarming.",
    outcome: "failure",
  },
  {
    participantId: "P11",
    segment: "New user",
    task: "Basket / minimum order value",
    severity: "high",
    observedBehavior:
      "Noticed a small basket subtotal but no indication of progress toward any minimum threshold while shopping.",
    quote: "A progress bar like 'add $8 more' would've saved me a trip back to the shop.",
    outcome: "partial",
  },
  {
    participantId: "P12",
    segment: "Returning user",
    task: "Delivery slot selection",
    severity: "medium",
    observedBehavior: "Found the delivery slot picker visually clear once reached, but wanted it earlier in the flow.",
    quote: "Once I found it, picking a slot was easy. Just wish I'd seen it sooner.",
    outcome: "partial",
  },
  {
    participantId: "P13",
    segment: "New user",
    task: "Order confirmation",
    severity: "low",
    observedBehavior: "Confirmation screen was clear and included delivery window and producer names.",
    quote: "The confirmation email/page was actually really reassuring.",
    outcome: "success",
  },
  {
    participantId: "P14",
    segment: "New user",
    task: "Product discovery",
    severity: "medium",
    observedBehavior:
      "Wanted more confidence signals about freshness dates and producer certifications before trusting a new-to-them seller.",
    quote: "How do I know this was actually picked this week and not last month?",
    outcome: "partial",
  },
  {
    participantId: "P15",
    segment: "Returning user",
    task: "Checkout",
    severity: "critical",
    observedBehavior:
      "Delivery slot they selected became unavailable between basket and payment, and the error message only said 'Something went wrong'.",
    quote: "It just said something went wrong. Wrong with what? My card? The slot? No idea.",
    outcome: "failure",
  },
  {
    participantId: "P16",
    segment: "New user",
    task: "Filtering",
    severity: "low",
    observedBehavior: "Used category filters (Produce, Dairy, Bakery) successfully with no issues.",
    quote: "Category tabs at the top were easy to use.",
    outcome: "success",
  },
  {
    participantId: "P17",
    segment: "Returning user",
    task: "Minimum order value",
    severity: "medium",
    observedBehavior:
      "Understood the minimum order concept but was frustrated it was store-wide rather than per-producer, since they wanted to order from two small producers separately.",
    quote: "I wanted a little from two farms, not a big order from one.",
    outcome: "partial",
  },
  {
    participantId: "P18",
    segment: "New user",
    task: "Understanding product availability",
    severity: "medium",
    observedBehavior:
      "Typed their postcode into a generic search box, unsure if it was meant for delivery checking or product search.",
    quote: "I typed my zip code into the search bar because I didn't see anywhere else to put it.",
    outcome: "partial",
  },
  {
    participantId: "P19",
    segment: "New user",
    task: "Adding products to basket",
    severity: "low",
    observedBehavior: "No issues adding or removing items; liked the undo toast after removing an item by mistake.",
    quote: "I accidentally removed something and the undo button saved me.",
    outcome: "success",
  },
  {
    participantId: "P20",
    segment: "Returning user",
    task: "Delivery slot selection",
    severity: "high",
    observedBehavior:
      "Selected a delivery slot, then changed an item in basket, and the slot silently reset without warning.",
    quote: "I picked my delivery time and then it just disappeared when I changed my order. Had to redo it.",
    outcome: "failure",
  },
  {
    participantId: "P21",
    segment: "New user",
    task: "Payment",
    severity: "high",
    observedBehavior:
      "Hesitated for over a minute at the card entry step, re-reading the total twice before continuing, then asked the moderator whether the price included delivery.",
    quote: "I just want to be sure that's the actual total before I hand over my card.",
    outcome: "partial",
  },
  {
    participantId: "P22",
    segment: "Returning user",
    task: "Payment",
    severity: "medium",
    observedBehavior: "Completed payment without issue and specifically noted appreciating the saved-card option.",
    quote: "Having my card already saved made this way faster than the first time.",
    outcome: "success",
  },
  {
    participantId: "P23",
    segment: "Returning user",
    task: "Reorder",
    severity: "medium",
    observedBehavior:
      "Tried to reorder a previous basket from order history but could not tell whether all items were still in season or available before re-adding them.",
    quote: "I just want to hit 'order again' and trust it'll flag anything that's changed.",
    outcome: "partial",
  },
  {
    participantId: "P24",
    segment: "Returning user",
    task: "Account and reorder",
    severity: "low",
    observedBehavior: "Found the order history list clear and appreciated seeing producer names next to past orders.",
    quote: "It's nice that I can see which farm I ordered the eggs from last time.",
    outcome: "success",
  },
  {
    participantId: "P25",
    segment: "New user",
    task: "Producer trust and freshness",
    severity: "medium",
    observedBehavior:
      "Compared two nearly identical listings and picked the one with a producer photo and harvest date, explicitly skipping the one without.",
    quote: "No photo of the farm and no date on it, so I just went with the other one.",
    outcome: "success",
  },
  {
    participantId: "P26",
    segment: "New user",
    task: "Product detail page",
    severity: "medium",
    observedBehavior:
      "Looked for a returns or freshness-guarantee policy on the product detail page and did not find one before adding to basket anyway.",
    quote: "I'd have felt better if it just said what happens if it shows up bruised or whatever.",
    outcome: "partial",
  },
  {
    participantId: "P27",
    segment: "New user",
    task: "Delivery postcode validation",
    severity: "medium",
    observedBehavior:
      "Entered an intentionally malformed postcode to see what would happen; the field accepted it silently and only failed much later at checkout.",
    quote: "It just let me type anything. I didn't find out it was wrong until way later.",
    outcome: "failure",
  },
  {
    participantId: "P28",
    segment: "Returning user",
    task: "Basket",
    severity: "low",
    observedBehavior:
      "Mentioned in passing that they'd like a way to save a basket for later without checking out, but did not attempt to look for the feature during the session.",
    quote: "Could I just save this for next week instead of buying now? Not sure if that's even a thing.",
    outcome: "partial",
  },
  {
    participantId: "P29",
    segment: "New user",
    task: "Product discovery",
    severity: "low",
    observedBehavior:
      "Spent a noticeably long time browsing without adding anything to basket, then left without completing the session task; unclear from observation alone whether this reflected disinterest, distraction, or a genuine usability barrier.",
    quote: "I'm just looking around for now.",
    outcome: "partial",
  },
  {
    participantId: "P30",
    segment: "Returning user",
    task: "Checkout",
    severity: "medium",
    observedBehavior:
      "Asked whether tipping the delivery driver was expected partway through checkout; no tipping prompt exists in the current flow, so this may reflect a habit carried over from other delivery apps rather than a gap in this product.",
    quote: "Is there usually a tip screen? I don't want to seem rude.",
    outcome: "partial",
  },
];

export function buildDemoFeedbackRecords(): FeedbackRecord[] {
  return RAW_FEEDBACK.map((r) => ({ id: makeId("fb"), ...r }));
}

export function buildDemoProject(): Project {
  const now = "2026-08-15T12:00:00.000Z";
  return {
    id: DEMO_PROJECT_ID,
    createdAt: "2026-07-08T09:00:00.000Z",
    updatedAt: now,
    brief: DEMO_BRIEF,
    knowledgeBase: buildDemoKnowledgeBase(),
    sourceFiles: buildDemoSourceFiles(),
    isDemo: true,
    sessions: [
      {
        id: makeId("session"),
        startedAt: "2026-07-08T09:00:00.000Z",
        summaryOfObjective: "Initial project setup and onboarding.",
        newNotes: [],
        newFileIds: [],
        openQuestionsAtStart: [],
      },
      {
        id: makeId("session"),
        startedAt: "2026-07-15T10:00:00.000Z",
        summaryOfObjective: "Reviewed round 3 usability testing notes and identified checkout friction points.",
        newNotes: [
          "Delivery information is discovered too late in the flow, typically at checkout.",
          "Minimum order threshold is not visible early enough.",
        ],
        newFileIds: [],
        openQuestionsAtStart: [
          "What is the actual minimum order value, and does it vary by delivery zone?",
        ],
      },
    ],
  };
}
