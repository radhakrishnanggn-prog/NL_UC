import type {
  AiRejectionCase,
  GoldenSetItem,
  MetricDecompositionNode,
  MvpUserTestSession,
  PrimaryInterview,
  SurveyQuestionSummary,
} from '../types/discovery';

export const SUPPORTING_ARTEFACT_PATHS = {
  surveyPdfPath: '/assets/aistudio/Urban_Company_Customer_Experiences___Repeat_Booking_Survey_a1b288ca.pdf',
  surveySourceUrl: 'https://docs.google.com/forms/d/1IGCfgGw-ZwIIJhEgbmcoHohHE5QX6QBtkO9zp_Bu8M0/viewanalytics',
  interviewsPdfPath: '/assets/aistudio/INTERVIEW_UC_f181f4eb.pdf',
};

export const METRIC_DECOMPOSITION: MetricDecompositionNode[] = [
  {
    id: 'MD-01',
    branchName: 'P(Subsequent Core Need Arises & Is Recognized Within 90 Days)',
    formulaRole: 'Top-of-funnel Post-Anchor Need Trigger',
    customerSideControllable: 'High (Customer-Side)',
    measurementProxy:
      'Self-reported post-job household needs in Survey Q6 (80% had subsequent needs) + seasonal/upkeep intent capture',
    segmentVariance:
      'Salon follows 4–6 week calendar cues; AC/Deep Clean suffer long post-job "done" voids (R4, R6) unless seasonal/adjacent cues surface.',
    opportunityLink: 'OPP-01 Living Home Health Log · OPP-02 Adjacent Need Mapper',
  },
  {
    id: 'MD-02',
    branchName: 'P(Customer Routes Next Need to UC Instead of DIY / Local / Delay)',
    formulaRole: 'Mental Model & Channel Recall Share',
    customerSideControllable: 'High (Customer-Side)',
    measurementProxy:
      'Survey Q9 ("What do you do first?": 50% UC vs 30% DIY vs 20% Google/Local) + cross-category awareness checks',
    segmentVariance:
      'Salon-first users (R5) compartmentalize UC as "grooming only"; non-returners handle smaller tasks via DIY or watchman/domestic help (R4, R5, R6).',
    opportunityLink: 'OPP-02 Cross-Category Bridge · OPP-04 Honest DIY/Specialist Triage',
  },
  {
    id: 'MD-03',
    branchName: 'P(Pre-Booking Uncertainty Resolved Without Friction or Over-Buying)',
    formulaRole: 'Triage & Scope Confidence Conversion',
    customerSideControllable: 'High (Customer-Side)',
    measurementProxy:
      'Symptom-to-SKU clarity, abandonment before checkout, and self-reported hesitation thresholds ("only when things get out of hand", R4)',
    segmentVariance:
      'Highest friction in Plumbing/Electrical & Appliances where users hesitate to book the wrong SKU and ask watchmen/local guys first.',
    opportunityLink: 'OPP-04 Pre-Booking Symptom Triage',
  },
  {
    id: 'MD-04',
    branchName: 'P(Anchor Job Quality, Pricing & Supply Fulfillment)',
    formulaRole: 'Baseline Execution Trust (Excluded / Non-Controllable Here)',
    customerSideControllable: 'Non-Controllable (Supply/Pricing)',
    measurementProxy:
      'Public 4.7+ weighted app ratings, Trustpilot redo/parts complaints, Survey Q5 (Trust & Reliability 45.5%)',
    segmentVariance:
      'Must remain healthy as a baseline, but constrained out of scope (cannot alter pro pay, pro management, pricing, or offer coupons).',
    opportunityLink: 'Out of constraint scope — treated as baseline assumption/guardrail',
  },
];

export const SURVEY_SUMMARY: SurveyQuestionSummary[] = [
  {
    id: 'SQ-1',
    question: 'Q1. Completed an Urban Company booking in the last 6 months? (n=11)',
    responsesCount: 11,
    topFindings: [
      { label: 'Yes', pct: 72.7, count: 8 },
      { label: 'No', pct: 27.3, count: 3 },
    ],
    insightImplication: 'Majority of surveyed sample has recent first-hand post-booking recall.',
  },
  {
    id: 'SQ-2',
    question: 'Q2. Core categories booked across respondents (n=11, multi-select)',
    responsesCount: 11,
    topFindings: [
      { label: 'Bathroom / Kitchen Cleaning', pct: 54.5, count: 6 },
      { label: 'Deep Cleaning', pct: 27.3, count: 3 },
      { label: 'Electrical Services', pct: 27.3, count: 3 },
      { label: 'Appliance Repair', pct: 27.3, count: 3 },
      { label: 'AC Servicing / Repair', pct: 18.2, count: 2 },
    ],
    insightImplication: 'Strong anchor concentration in cleaning, electrical/appliances, and AC.',
  },
  {
    id: 'SQ-3',
    question: 'Q3. Total UC bookings completed & Q7. Completed another within 90 days?',
    responsesCount: 11,
    topFindings: [
      { label: '2–3 total bookings', pct: 54.5, count: 6 },
      { label: '1 booking only', pct: 27.3, count: 3 },
      { label: '90-day repeat: Yes (n=9)', pct: 55.6, count: 5 },
      { label: '90-day repeat: No (n=9)', pct: 44.4, count: 4 },
    ],
    insightImplication:
      'Nearly half (44.4%) did NOT complete another booking within 90 days despite mostly positive impressions.',
  },
  {
    id: 'SQ-4',
    question: 'Q5. What mattered most when choosing Urban Company? (n=11)',
    responsesCount: 11,
    topFindings: [
      { label: 'Trust and reliability', pct: 45.5, count: 5 },
      { label: 'Professional expertise', pct: 27.3, count: 3 },
      { label: 'Convenience', pct: 18.2, count: 2 },
      { label: 'Service quality', pct: 9.1, count: 1 },
    ],
    insightImplication:
      'Zero respondents picked price discounts as top driver—confirming non-discount trust/convenience levers fit real user motivation.',
  },
  {
    id: 'SQ-5',
    question: 'Q9. When you need a home service, what do you usually do first? (n=10)',
    responsesCount: 10,
    topFindings: [
      { label: 'Open Urban Company', pct: 50.0, count: 5 },
      { label: 'Try to manage it myself (DIY)', pct: 30.0, count: 3 },
      { label: 'Search on Google', pct: 10.0, count: 1 },
      { label: 'Contact a local service provider', pct: 10.0, count: 1 },
    ],
    insightImplication:
      'Crucial primary-research refinement: 30% try DIY first! Over-nudging DIY tasks would erode trust; honest triage builds credibility.',
  },
  {
    id: 'SQ-6',
    question: 'Q10. How do you generally manage household maintenance? (n=10)',
    responsesCount: 10,
    topFindings: [
      { label: 'Plan services in advance', pct: 40.0, count: 4 },
      { label: 'Book only when something breaks (Reactive)', pct: 30.0, count: 3 },
      { label: 'Depend on family members', pct: 20.0, count: 2 },
      { label: 'No fixed approach', pct: 10.0, count: 1 },
    ],
    insightImplication:
      'Half of households are reactive or rely on family coordination—directly aligning with Home Health Logs & Household Sharing.',
  },
];

export const PRIMARY_INTERVIEWS: PrimaryInterview[] = [
  {
    id: 'R1',
    segmentStatus: 'Repeater',
    totalBookings: 9,
    anchorCategory: 'AC Service',
    nextNeedOrBooking: 'Bathroom Cleaning (booked UC before relatives visited)',
    decisionAndFinding:
      'Needed pre-monsoon AC service; opened UC directly for predictability and zero negotiation with local mechanics.',
    postJobExpectation:
      'Clean bill and smooth finish; did not look for follow-up, though noted a maintenance reminder months later would make sense.',
    otherNeedsAndWorkaround:
      'Minor tap dripping & fan dusting—fixed fan herself, delayed tap, used building handyman for tiny quick fix.',
    mindsetAndSeparator:
      'Reactive/event-driven; returned within 90 days because an external social deadline (relatives visiting) triggered a core cleaning job.',
  },
  {
    id: 'R2',
    segmentStatus: 'Repeater',
    totalBookings: 14,
    anchorCategory: 'Deep Kitchen Clean',
    nextNeedOrBooking: 'Salon at Home (booked UC during busy work week)',
    decisionAndFinding:
      'Daily cooking grease became obvious; picked UC because she already trusted its booking flow during busy weeks.',
    postJobExpectation:
      'Paid online and moved on, yet felt a "mild void" once kitchen was spotless—no clear sense of what next home task deserved attention.',
    otherNeedsAndWorkaround:
      'Needed haircut/waxing (booked UC) and wardrobe decluttering (handled herself).',
    mindsetAndSeparator:
      'Treats UC as a high-trust time-saver when pressed for time rather than an ongoing household partner.',
  },
  {
    id: 'R3',
    segmentStatus: 'Repeater',
    totalBookings: 6,
    anchorCategory: 'Plumbing Repair',
    nextNeedOrBooking: 'Geyser / Appliance Service (booked UC weeks later)',
    decisionAndFinding:
      'Leaking sink trap needed same-day reliability after neighborhood plumber missed two earlier promises.',
    postJobExpectation:
      'Expected basic reliability; felt relieved rather than prompted to explore other categories.',
    otherNeedsAndWorkaround:
      'Water heater dipped (returned to UC); loose light switch ignored for now.',
    mindsetAndSeparator:
      'Reactive problem-solver who returns when pain is acute and local alternatives have failed.',
  },
  {
    id: 'R4',
    segmentStatus: 'Non-Repeater',
    totalBookings: 3,
    anchorCategory: 'Deep Home Clean',
    nextNeedOrBooking: 'No 90-day UC repeat (spot-cleaned sofa, neighbor/caretaker for curtain rod)',
    decisionAndFinding:
      'Post-renovation/moving dust made apartment hard to manage; picked UC for structured full-home package.',
    postJobExpectation:
      'Paid and felt "done" with home chores after the big reset; expected zero post-job guidance.',
    otherNeedsAndWorkaround:
      'Sofa spot care (DIY spray) and tilted curtain rod (asked neighbor/building caretaker).',
    mindsetAndSeparator:
      'High booking threshold ("only when things get out of hand") plus low awareness of smaller, lower-friction follow-up care.',
  },
  {
    id: 'R5',
    segmentStatus: 'Non-Repeater',
    totalBookings: 5,
    anchorCategory: 'Salon at Home',
    nextNeedOrBooking: 'No 90-day UC repeat (domestic help / Sunday DIY for fans & bathroom descaling)',
    decisionAndFinding:
      'Wanted salon convenience before a busy week; opened UC straight for grooming.',
    postJobExpectation:
      'Happy with polish and payment; expected nothing else.',
    otherNeedsAndWorkaround:
      'Needed ceiling fan cleaning and bathroom descaling over next 2 months; asked domestic help or did quick Sunday bits.',
    mindsetAndSeparator:
      'Strict mental compartmentalization: UC = "my grooming app", not "house chores"—cross-category discovery never occurred.',
  },
  {
    id: 'R6',
    segmentStatus: 'Non-Repeater',
    totalBookings: 2,
    anchorCategory: 'AC Service',
    nextNeedOrBooking: 'No 90-day UC repeat (drain cleaner bottle + DIY sweeping)',
    decisionAndFinding:
      'AC cooling dropped mid-season; booked familiar AC package on UC.',
    postJobExpectation:
      'Cooling returned, paid bill, closed app. Expected a working AC, not ongoing engagement.',
    otherNeedsAndWorkaround:
      'Minor kitchen drain slowness and room dusting—handled with off-the-shelf drain cleaner and self-mopping.',
    mindsetAndSeparator:
      'Purely reactive to acute discomfort; once immediate discomfort vanished, home services dropped off his mental radar completely.',
  },
];

export const PROBLEM_EVOLUTION = {
  targetSegment:
    'Satisfied Single-Category Completers in Tier-1/Tier-2 Apartments (2–5 lifetime bookings, anchor in AC, Deep Cleaning, or Salon)',
  journeyScenario:
    'Days 1–60 immediately following a smooth, paid anchor booking—after the OTP closes and the invoice PDF is archived, when subsequent minor or adjacent household needs arise.',
  productOutcome:
    'Increase post-anchor multi-category awareness and honest home-care continuity (converting silent post-job voids and small-task uncertainty into timely, justified core repeat bookings without discounts).',
  rootCause:
    'Two compounding behavioral blockers occur even when nothing went wrong with the anchor job: (1) Post-Job Dead-End Void—completion leaves no household maintenance artifact or upcoming seasonal cue (R2, R4, R6), and (2) Category Compartmentalization & High Action Threshold—customers pigeonhole UC into one vertical ("my grooming app" R5, "my AC app" R6) and default to DIY (30% in Survey Q9), domestic help, or procrastination for emerging needs until an acute breakdown hits outside the 90-day window.',
  existingWorkarounds: [
    'Attempting quick DIY fixes first (30% of surveyed users, plus R4 sofa spray, R6 drain cleaner)',
    'Asking building caretakers, domestic help, or apartment WhatsApp groups for small fixes (R1, R4, R5)',
    'Delaying non-urgent issues like loose switches or dripping taps until acute discomfort or guest visits (R1, R3, R4)',
  ],
  discoveryVsPrimaryDelta: [
    {
      dimension: 'Why Non-Returners Churned',
      aiDiscoveryHypothesis:
        'Public Reddit & Play Store posts pointed heavily toward Society WhatsApp local plumbers and spare-parts price anxiety.',
      primaryResearchReality:
        'Interviews (R4, R5, R6) & Survey (Q4, Q5, Q9) showed satisfied non-returners primarily felt "done" after the anchor job, compartmentalized UC by single category, and handled subsequent tasks via DIY (30%) or domestic help—not anger or price objections.',
    },
    {
      dimension: 'Role of Reminders & Triage',
      aiDiscoveryHypothesis:
        'Suggested proactive recurring reminders across all home chores.',
      primaryResearchReality:
        'R1 welcomed realistic months-later seasonal cues, while R4/R6 warned they only book when threshold is clear—proving our MVP MUST honestly endorse DIY for trivial chores so specialist nudges stay credible.',
    },
  ],
  userValue:
    'Gives households a calm, no-pressure memory of what was serviced, honest DIY-vs-specialist guidance that saves money/time on minor tasks, and zero-guesswork clarity when an issue genuinely warrants a trained technician.',
  businessRationale:
    'Repeat customers drive ~84% of Urban Company’s NTV. Converting even a modest slice of the 44.4% non-returning satisfied cohort into a second core booking within 90 days compounds multi-category retention LTV without eroding margin via discounts or altering partner economics.',
};

export const GOLDEN_SET_ITEMS: GoldenSetItem[] = [
  {
    id: 'GS-01',
    source: 'Reddit India',
    excerpt: 'Booked UC when shifting to Whitefield; both jobs solid. For small tap leaks now we ask MyGate WhatsApp.',
    humanLabel: 'Silent Churn · Outside-App Society Shift',
    aiLabel: 'Silent Churn · Outside-App Society Shift',
    agreed: true,
    failureOrCorrectionNote: 'Exact match on satisfied anchor + off-platform shift.',
  },
  {
    id: 'GS-02',
    source: 'Reddit India',
    excerpt: 'Wait UC does bathroom grouting and chimney servicing too? I only open it in April for AC.',
    humanLabel: 'Silent Churn · Single-Category Mental Silo',
    aiLabel: 'Silent Churn · Single-Category Mental Silo',
    agreed: true,
    failureOrCorrectionNote: 'Correctly identified category compartmentalization.',
  },
  {
    id: 'GS-03',
    source: 'Play Store',
    excerpt: 'AC technician cleaned well, 4 stars, but 2 months later wife had no idea if gas was topped up or coil washed.',
    humanLabel: 'Silent Churn · Missing Post-Job Asset Record',
    aiLabel: 'Silent Churn · Missing Post-Job Asset Record',
    agreed: true,
    failureOrCorrectionNote: 'Matched post-completion memory gap.',
  },
  {
    id: 'GS-04',
    source: 'Trustpilot & Forums',
    excerpt: 'Quoted ₹3,500 for PCB replacement on top of visit fee; society electrician fixed capacitor for ₹200.',
    humanLabel: 'Active Churn · Spare-Parts Trust Friction',
    aiLabel: 'Active Churn · Spare-Parts Trust Friction',
    agreed: true,
    failureOrCorrectionNote: 'Correctly flagged 1-star active churn (down-weighted in calibration).',
  },
  {
    id: 'GS-05',
    source: 'App Store',
    excerpt: 'Polite carpenter fixed hinge. Once OTP closes, only a flat invoice PDF remains—no note on loose fittings spotted.',
    humanLabel: 'Silent Churn · Missing Post-Job Asset Record',
    aiLabel: 'Silent Churn · Missing Post-Job Asset Record',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-06',
    source: 'YouTube Comments',
    excerpt: 'How often should kitchen chimney and sofa dry cleaning be done? Nobody tracks it until grease drips.',
    humanLabel: 'Unmet Need · Maintenance Cadence Clarity',
    aiLabel: 'Unmet Need · Maintenance Cadence Clarity',
    agreed: true,
    failureOrCorrectionNote: 'Matched proactive cadence gap.',
  },
  {
    id: 'GS-07',
    source: 'Play Store',
    excerpt: 'Not sure if geyser issue needs descaling, thermostat or plumber—so I asked watchman to look first.',
    humanLabel: 'Silent Churn · Pre-Booking Diagnostic Ambiguity',
    aiLabel: 'Active Churn · Watchman Cost Comparison',
    agreed: false,
    failureOrCorrectionNote:
      'AI FAILURE #1: Engine misclassified diagnostic SKU confusion as price comparison with watchman. Corrected to Diagnostic Ambiguity.',
  },
  {
    id: 'GS-08',
    source: 'Reddit India',
    excerpt: 'Once you see the salon & cleaning checklist, zero haggling at 8 PM after office—we check UC before landlord.',
    humanLabel: 'Returner Driver · Predictability & Zero Haggling',
    aiLabel: 'Returner Driver · Predictability & Zero Haggling',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-09',
    source: 'UC Shareholder & DRHP',
    excerpt: '84% of Net Transaction Value comes from repeat customers adopting multiple home service categories.',
    humanLabel: 'Baseline Anchor · Multi-Category Repeat NTV',
    aiLabel: 'Baseline Anchor · Multi-Category Repeat NTV',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-10',
    source: 'YouTube Comments',
    excerpt: 'Mother insists on calling our 10-year colony plumber; thinks app guys upsell parts. I still book UC salon.',
    humanLabel: 'Segment Split · Multi-Gen Household Compartmentalization',
    aiLabel: 'Segment Split · Multi-Gen Household Compartmentalization',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-11',
    source: 'Play Store',
    excerpt: 'Great deep clean before parents visited! Probably won’t need UC again till next Diwali.',
    humanLabel: 'Silent Churn · Event-Only / High Threshold Mindset',
    aiLabel: 'Returner Driver · High 5-Star Satisfaction',
    agreed: false,
    failureOrCorrectionNote:
      'AI FAILURE #2: Engine treated 5-star praise as high repeat likelihood, missing the "not till next Diwali" 365-day cliff.',
  },
  {
    id: 'GS-12',
    source: 'Reddit India',
    excerpt: 'Plumber told me privately: WhatsApp me directly next time for small tap washer fixes.',
    humanLabel: 'Silent Churn · Direct Pro Disintermediation',
    aiLabel: 'Silent Churn · Direct Pro Disintermediation',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-13',
    source: 'App Store',
    excerpt: 'App UI is clean and fast, booked AC service in 2 minutes when guests arrived.',
    humanLabel: 'Returner Driver · Urgency Speed & Frictionless UX',
    aiLabel: 'Returner Driver · Urgency Speed & Frictionless UX',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-14',
    source: 'Trustpilot & Forums',
    excerpt: 'Customer care took 4 days to resolve a refund claim on cancelled painting slot.',
    humanLabel: 'Excluded Scope · Refund / Support Escalation',
    aiLabel: 'Excluded Scope · Refund / Support Escalation',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-15',
    source: 'Reddit India',
    excerpt: 'Moved to HSR knowing nobody—booked kitchen clean, then sofa and RO within a month.',
    humanLabel: 'Returner Driver · New-Mover Multi-Category Bridge',
    aiLabel: 'Returner Driver · New-Mover Multi-Category Bridge',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-16',
    source: 'Play Store',
    excerpt: 'Please add a 15-minute InstaHelp option for daily dishwashing in my PIN code.',
    humanLabel: 'Excluded Scope · InstaHelp Housekeeping',
    aiLabel: 'Excluded Scope · InstaHelp Housekeeping',
    agreed: true,
    failureOrCorrectionNote: 'Correctly excluded InstaHelp per anchor cohort definition.',
  },
  {
    id: 'GS-17',
    source: 'YouTube Comments',
    excerpt: 'I just bought urban clap drain cleaner and fixed the slow sink myself over Sunday.',
    humanLabel: 'Silent Churn · DIY First Reflex',
    aiLabel: 'Returner Driver · Brand Affinity',
    agreed: false,
    failureOrCorrectionNote:
      'AI FAILURE #3: Seeing the brand name fooled AI into scoring affinity, ignoring that user solved the follow-up job DIY without booking.',
  },
  {
    id: 'GS-18',
    source: 'App Store',
    excerpt: 'Wife booked salon on her phone and I booked RO on mine—wish our flat had one shared warranty tab.',
    humanLabel: 'Unmet Need · Shared Household Coordination',
    aiLabel: 'Unmet Need · Shared Household Coordination',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-19',
    source: 'Reddit India',
    excerpt: 'In Tier-2 Jaipur we use UC mainly for bridal/salon; dad handles electrician through local shop.',
    humanLabel: 'Segment Split · Tier-2 Category Narrowing',
    aiLabel: 'Segment Split · Tier-2 Category Narrowing',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
  {
    id: 'GS-20',
    source: 'Trustpilot & Forums',
    excerpt: 'Inspection charge ₹199 wasted because technician said brand service center is required for inverter board.',
    humanLabel: 'Active Churn · Pre-Booking Diagnostic Ambiguity',
    aiLabel: 'Active Churn · Pre-Booking Diagnostic Ambiguity',
    agreed: true,
    failureOrCorrectionNote: 'Matched.',
  },
];

export const AI_REJECTION_CASES: AiRejectionCase[] = [
  {
    id: 'REJ-01',
    stage: 'Thematic Coding (Golden Set GS-11)',
    aiClaim:
      'Classified "Great deep clean before parents visited! Probably won’t need UC again till next Diwali" as a High-Repeat Returner Signal due to positive sentiment.',
    whyRejected:
      'Positive 5-star sentiment masked a 12-month repeat horizon that falls completely outside the 90-day strategic window.',
    pmCorrection:
      'Re-labeled as Silent Churn (Event-Only Mindset) and added explicit 90-day horizon detection rules to prompt templates.',
  },
  {
    id: 'REJ-02',
    stage: 'Opportunity Generation (Initial Draft)',
    aiClaim:
      'Early synthesis proposed launching a "UC Care Plus" zero-visit-fee bundle or "₹150 second-category welcome credit within 45 days" to bridge Salon -> Cleaning.',
    whyRejected:
      'Directly violated hard project constraints prohibiting discounts, coupons, memberships, and pricing changes.',
    pmCorrection:
      'Rejected pricing/membership recommendations and enforced a programmatic 4-point constraint audit on every server-side synthesis.',
  },
  {
    id: 'REJ-03',
    stage: 'Post-Research Product Scope (After R1–R6 & Survey Q9)',
    aiClaim:
      'Discovery engine initially recommended aggressive Day-14/Day-30 push nudges for every minor home task (fan dusting, sink slowness, spot stains).',
    whyRejected:
      'Primary interviews (R4, R5, R6) and Survey Q9 (30% try DIY first) showed users intentionally DIY tiny chores and distrust apps that push unnecessary bookings.',
    pmCorrection:
      'Added the honest DIY_SAFE_GUIDE tool and anti-over-nudging guardrail inside HomeCare Companion so the MVP actively tells users when NOT to book.',
  },
];

export const INITIAL_MVP_USER_TESTS: MvpUserTestSession[] = [
  {
    id: 'UT-01',
    participantProfile: 'Working Professional · Anchor: AC Service (Non-Repeater profile, similar to R6)',
    taskAttempted:
      'Entered recent AC foam-jet completion + asked about slow kitchen sink drain and room dusting.',
    toolTriggered: 'DIY_SAFE_GUIDE',
    whatWorked:
      'Immediately appreciated being told NOT to book a plumber for a minor slow drain, and saved the 60-day AC filter rinse reminder.',
    frictionObserved:
      'Initially hesitated on how much detail to type in the "follow-up issue" box before seeing preset examples.',
    nextIterationChange:
      'Added 1-click realistic post-job scenario presets (AC + slow drain, Deep Clean + curtain rod, Salon + bathroom scaling).',
  },
  {
    id: 'UT-02',
    participantProfile: 'Nuclear Couple · Anchor: Deep Kitchen Clean (Repeater profile, similar to R2)',
    taskAttempted:
      'Logged Deep Kitchen Clean and inspected what to watch next over the coming 90 days.',
    toolTriggered: 'POST_JOB_MAINTENANCE_TIMELINE',
    whatWorked:
      'Liked turning an invisible past job into a shareable Home Asset Card (chimney filter check at Day 45, RO cartridge check at Day 60).',
    frictionObserved:
      'Wanted a quick copy/share summary to send to spouse on WhatsApp without forwarding raw app screenshots.',
    nextIterationChange:
      'Added a clean "Copy Home Care Summary" button so partners/flatmates can share the checklist directly.',
  },
  {
    id: 'UT-03',
    participantProfile: 'Multi-Category Household · Anchor: Salon at Home + Bathroom Hard-Water Scaling (similar to R5)',
    taskAttempted:
      'Entered Salon at Home completion + asked how to handle stubborn hard-water bathroom tile scaling and loose geyser switch.',
    toolTriggered: 'CATEGORY_BRIDGE_&_SYMPTOM_TRIAGE',
    whatWorked:
      'Clarified that vinegar DIY works for light tap spots while deep grout/tile scaling + electrical switch inspection sit in separate core categories—bridging the "grooming-only" silo.',
    frictionObserved:
      'Asked for clear indication of what the customer can inspect visually in 2 minutes before deciding to book.',
    nextIterationChange:
      'Added "What to Inspect Before Deciding" field directly inside the Specialist Worth Considering card.',
  },
];

export const SUCCESS_METRICS_FRAMEWORK = {
  northStar: {
    name: '90-Day Core Repeat Booking Rate',
    definition:
      'Share of Month M first-completed core-category anchor customers (excluding InstaHelp, redos, warranty, refunds) who complete >=1 subsequent core booking in any category within 90 days.',
  },
  leadingIndicators: [
    {
      metric: 'Home Care Record Activation Rate',
      definition: '% of anchor completers who generate or save a Post-Job Home Asset Card within 7 days of completion.',
      rationale: 'Measures whether customers replace the post-OTP dead end with an active household memory artifact.',
    },
    {
      metric: 'Triage-to-Category Clarity Rate',
      definition: '% of Symptom Triage sessions that resolve to an explicit path (DIY vs. specific Core Category) without user bounce.',
      rationale: 'Tests whether pre-booking SKU ambiguity is eliminated before customers default to watchmen/WhatsApp.',
    },
    {
      metric: 'Cross-Category Exploration Rate (Days 14–60)',
      definition: '% of single-category anchor users viewing or bookmarking a second core category from their 90-day watchlist.',
      rationale: 'Predicts breaking the "UC = just AC / just Salon" mental silo before Day 90.',
    },
  ],
  agentAndGuardrailMetrics: [
    {
      metric: 'Agent Tool-Selection Precision (Human-Audited)',
      definition:
        '% of sampled MVP sessions where the agent selected the right tool (DIY_SAFE_GUIDE vs. POST_JOB_MAINTENANCE_TIMELINE vs. CATEGORY_BRIDGE_&_SYMPTOM_TRIAGE) per a 3-label rubric.',
      target: '>= 90% on weekly 50-session human audit',
    },
    {
      metric: 'Anti-Over-Nudging / False-Urgency Rate (Guardrail)',
      definition:
        '% of trivial/DIY-eligible inputs (e.g., fan dusting, slow drain, minor spot clean) where the agent wrongly nudges a paid booking instead of recommending DIY/Watch.',
      target: '< 5% false-booking nudge rate',
    },
    {
      metric: 'Post-Service Opt-Out / Dismissal Rate (Guardrail)',
      definition:
        '% of users muting or dismissing 30/60/90-day maintenance cues, plus redo/refund rate on triage-assisted bookings.',
      target: '< 8% mute rate; zero lift in post-booking redo claims',
    },
  ],
};

export const RISKS_AND_MITIGATIONS = [
  {
    risk: 'Over-Nudging & Promo Fatigue',
    severity: 'High',
    mechanism:
      'If maintenance cues feel like disguised marketing blasts, users mute notifications and lose trust (R4, R6 threshold sensitivity).',
    mitigation:
      'Hardcode DIY_SAFE_GUIDE triage so trivial chores explicitly recommend zero booking; cap cues strictly to seasonal/asset events tied to prior service.',
  },
  {
    risk: 'Hallucinated Appliance / Technical Advice',
    severity: 'High',
    mechanism:
      'LLM could give unsafe electrical/gas repair instructions or misdiagnose an issue that actually requires an authorized brand technician.',
    mitigation:
      'Constrain DIY steps strictly to non-invasive surface care (filter rinse, drain cleaner, visual checks) and flag electrical/refrigerant/gas faults as inspection-only.',
  },
  {
    risk: 'Cold-Start & Sparse Input Context',
    severity: 'Medium',
    mechanism:
      'Users may not remember exact AC model or last service scope once OTP closes.',
    mitigation:
      'Pre-populate sensible defaults from the chosen core service name and city climate, letting users customize in under 15 seconds.',
  },
  {
    risk: 'Low-Frequency Household Ceiling',
    severity: 'Medium',
    mechanism:
      'Some single-person dwellings genuinely have zero second core-category need within 90 days.',
    mitigation:
      'Measure lift cleanly against holdout cohorts and avoid forcing artificial urgency—preserve goodwill for Day 90+ returns.',
  },
];
