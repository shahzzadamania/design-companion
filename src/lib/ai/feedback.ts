import { FeedbackRecord, FeedbackSynthesisResult, FeedbackTheme, Severity, SEVERITY_WEIGHT } from "../types";
import { makeId } from "../utils";

interface ThemeRule {
  id: string;
  title: string;
  description: string;
  match: (r: FeedbackRecord) => boolean;
  journey: string;
  rootCauseHypotheses: string[];
  recommendedActions: string[];
  strategicImportance: number; // 1-5, how much this matters to the stated business goal
}

const THEME_RULES: ThemeRule[] = [
  {
    id: "delivery-info-late",
    title: "Delivery information is discovered too late",
    description:
      "Users don't see delivery timing or slot options until checkout, causing wasted effort and abandonment when timing doesn't work.",
    match: (r) =>
      /delivery slot selection/i.test(r.task) ||
      /didn't know delivery|week away|found it sooner|slot until|delivery.*checkout/i.test(r.observedBehavior + r.quote),
    journey: "Discovery -> Basket -> Checkout",
    rootCauseHypotheses: [
      "Delivery slot selection is currently only exposed as a checkout step, not earlier in the funnel.",
      "There is no persistent delivery-status indicator visible while browsing or in the basket.",
    ],
    recommendedActions: [
      "Surface delivery slot availability at the product listing or basket stage, not only at checkout.",
      "Add a persistent delivery-window indicator visible throughout the shopping session.",
    ],
    strategicImportance: 5,
  },
  {
    id: "min-order-visibility",
    title: "Minimum order threshold is not visible early enough",
    description: "The minimum basket value required for delivery is only revealed at checkout, blocking users who didn't plan for it.",
    match: (r) =>
      /minimum order/i.test(r.task) || /minimum/i.test(r.observedBehavior + r.quote),
    journey: "Basket -> Checkout",
    rootCauseHypotheses: [
      "Minimum order value is enforced only as a checkout-time validation rather than being shown proactively in the basket.",
      "No progress-toward-minimum indicator exists in the current basket UI.",
    ],
    recommendedActions: [
      "Add a minimum-order progress indicator visible in the basket as soon as items are added.",
      "Show the threshold value on the product or category page for context before basket-building begins.",
    ],
    strategicImportance: 5,
  },
  {
    id: "postcode-availability",
    title: "Users are unsure whether items are available in their postcode",
    description: "Delivery/postcode eligibility is unclear during browsing, leading to items being added and later removed or blocked.",
    match: (r) =>
      /availability/i.test(r.task) || /postcode|zip code|deliverable|removed.*undeliverable/i.test(r.observedBehavior + r.quote),
    journey: "Product discovery -> Basket",
    rootCauseHypotheses: [
      "Availability by postcode is not checked or displayed until checkout or basket validation.",
      "There is no clear entry point for users to provide their postcode before browsing.",
    ],
    recommendedActions: [
      "Introduce an early postcode/availability check before or during product browsing.",
      "Badge product cards clearly as deliverable or not once a postcode is known.",
    ],
    strategicImportance: 5,
  },
  {
    id: "filter-labels-broad",
    title: "Filter labels are too broad or ambiguous",
    description: "Filter names like 'Fresh' don't communicate concrete meaning (e.g. timing), and filter combinations can silently return zero results.",
    match: (r) => /filtering/i.test(r.task),
    journey: "Product discovery",
    rootCauseHypotheses: [
      "Filter taxonomy was designed around internal product attributes rather than user intent language.",
      "Zero-result states from filter combinations provide no explanation.",
    ],
    recommendedActions: [
      "Rename ambiguous filters (e.g. 'Fresh') to communicate concrete meaning (e.g. delivery timing).",
      "Add explanatory zero-result states that suggest which filter to relax.",
    ],
    strategicImportance: 3,
  },
  {
    id: "producer-confidence",
    title: "Users want more confidence signals about producers and freshness",
    description: "Users are hesitant to trust unfamiliar producers without visible freshness or certification cues.",
    match: (r) => /discovery/i.test(r.task) && /freshness|certif|trust|farm|picked/i.test(r.observedBehavior + r.quote),
    journey: "Product discovery",
    rootCauseHypotheses: [
      "Producer and freshness information exists but is not surfaced prominently on listing cards.",
    ],
    recommendedActions: [
      "Add producer name and freshness/harvest-date badges directly to product cards, not only detail pages.",
    ],
    strategicImportance: 3,
  },
  {
    id: "basket-progress-unclear",
    title: "The basket does not clearly explain progress toward the delivery minimum",
    description: "Users can't tell how close they are to meeting delivery/order minimums while shopping.",
    match: (r) => /basket/i.test(r.task) && /progress|minimum|threshold/i.test(r.observedBehavior + r.quote),
    journey: "Basket",
    rootCauseHypotheses: ["No basket-level progress indicator exists for minimum-order thresholds."],
    recommendedActions: ["Add a real-time progress indicator in the basket showing distance to the delivery minimum."],
    strategicImportance: 4,
  },
  {
    id: "vague-errors",
    title: "Error messages are too vague to act on",
    description: "Generic error messages like 'Something went wrong' leave users unsure what failed or what to do next.",
    match: (r) => /something went wrong|no idea|didn't know what/i.test(r.observedBehavior + r.quote),
    journey: "Checkout",
    rootCauseHypotheses: ["Checkout error handling surfaces a single generic message regardless of failure cause."],
    recommendedActions: ["Differentiate error messages by cause (payment, slot expiry, stock change) with a specific recovery action for each."],
    strategicImportance: 4,
  },
  {
    id: "silent-state-changes",
    title: "The system silently changes the user's order without warning",
    description: "Items or delivery slots are removed/reset automatically without clear notice, undermining trust.",
    match: (r) => /silently|automatically removed|just disappeared|quietly removed/i.test(r.observedBehavior + r.quote),
    journey: "Basket -> Checkout",
    rootCauseHypotheses: ["State changes (slot reset, item removal) are applied without a visible notification or confirmation."],
    recommendedActions: ["Surface an explicit, dismissible notice any time the system changes basket or delivery state on the user's behalf."],
    strategicImportance: 4,
  },
];

function evidenceVsInterpretation(records: FeedbackRecord[]): { evidence: string[]; interpretation: string[] } {
  const evidence = records.map((r) => `${r.participantId} (${r.segment}): "${r.quote}" — observed during ${r.task}.`);
  const interpretation = [
    "Interpretation: recurring language around timing and thresholds suggests the core issue is disclosure timing, not the underlying business rules themselves.",
  ];
  return { evidence, interpretation };
}

export interface SynthesisWeighting {
  severity: number;
  frequency: number;
  strategic: number;
}

export const DEFAULT_WEIGHTING: SynthesisWeighting = { severity: 1, frequency: 1, strategic: 1 };

function computeConfidence(n: number): "high" | "medium" | "low" {
  if (n >= 4) return "high";
  if (n >= 2) return "medium";
  return "low";
}

function maxSeverity(records: FeedbackRecord[]): Severity {
  let best: Severity = "low";
  for (const r of records) {
    if (SEVERITY_WEIGHT[r.severity] > SEVERITY_WEIGHT[best]) best = r.severity;
  }
  return best;
}

export function synthesizeFeedback(
  records: FeedbackRecord[],
  weighting: SynthesisWeighting = DEFAULT_WEIGHTING
): FeedbackSynthesisResult {
  const themes: FeedbackTheme[] = [];

  for (const rule of THEME_RULES) {
    const matched = records.filter(rule.match);
    if (matched.length === 0) continue;
    const severity = maxSeverity(matched);
    const frequency = matched.length;
    const { evidence, interpretation } = evidenceVsInterpretation(matched);
    const priorityScore =
      SEVERITY_WEIGHT[severity] * weighting.severity * frequency * weighting.frequency * rule.strategicImportance * weighting.strategic;

    themes.push({
      id: makeId("theme"),
      title: rule.title,
      description: rule.description,
      severity,
      frequency,
      affectedJourneys: [rule.journey],
      quotes: matched.slice(0, 4).map((r) => r.quote),
      evidence,
      interpretation,
      rootCauseHypotheses: rule.rootCauseHypotheses,
      recommendedActions: rule.recommendedActions,
      priorityScore: Math.round(priorityScore * 10) / 10,
      confidence: computeConfidence(frequency),
    });
  }

  themes.sort((a, b) => b.priorityScore - a.priorityScore);

  const totalRecords = records.length;
  const failureCount = records.filter((r) => r.outcome === "failure").length;
  const topThemeTitles = themes.slice(0, 3).map((t) => t.title.toLowerCase());

  const executiveSummary =
    themes.length > 0
      ? `Across ${totalRecords} usability sessions (${failureCount} ended in task failure), the most significant issues are: ${topThemeTitles.join("; ")}. These cluster around disclosure timing — critical information (delivery, availability, minimum order) is revealed too late in the journey rather than being wrong in substance.`
      : `Across ${totalRecords} usability sessions, no strong recurring theme was detected with the current data. Consider gathering more sessions or reviewing task coverage.`;

  const stakeholderSummary =
    themes.length > 0
      ? `Usability testing (${totalRecords} synthetic sessions) surfaced ${themes.length} recurring issues, led by "${themes[0].title}" (priority score ${themes[0].priorityScore}). Recommended next step: ${themes[0].recommendedActions[0]} This is projected to directly address the stated goal of reducing checkout abandonment.`
      : `Usability testing (${totalRecords} synthetic sessions) did not surface a dominant recurring issue. Recommend broader task coverage before prioritizing design changes.`;

  const openQuestions = [
    "Do these qualitative findings hold up against quantitative funnel/analytics data?",
    "Which of these themes, if fixed, would most likely move the checkout abandonment metric?",
    "Are there segment-specific differences (new vs returning users) worth testing separately?",
  ];

  return {
    executiveSummary,
    themes,
    openQuestions,
    stakeholderSummary,
    weighting,
    totalRecordsAnalyzed: totalRecords,
  };
}

export function parseFeedbackCsv(csv: string): FeedbackRecord[] {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const idx = (name: string) => header.indexOf(name);

  const records: FeedbackRecord[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length < 2) continue;
    const severityRaw = (cols[idx("severity")] ?? "medium").toLowerCase().trim();
    const outcomeRaw = (cols[idx("outcome")] ?? cols[idx("result")] ?? "partial").toLowerCase().trim();
    records.push({
      id: makeId("fb"),
      participantId: cols[idx("participantid")] ?? cols[idx("participant")] ?? `P${i}`,
      segment: cols[idx("segment")] ?? "Unspecified",
      task: cols[idx("task")] ?? "Unspecified task",
      severity: (["critical", "high", "medium", "low"].includes(severityRaw) ? severityRaw : "medium") as Severity,
      observedBehavior: cols[idx("observedbehavior")] ?? cols[idx("observation")] ?? "",
      quote: cols[idx("quote")] ?? "",
      outcome: (["success", "failure", "partial"].includes(outcomeRaw) ? outcomeRaw : "partial") as FeedbackRecord["outcome"],
    });
  }
  return records;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}
