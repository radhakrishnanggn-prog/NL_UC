export type ServiceCategory =
  | 'All Categories'
  | 'AC Service & Repair'
  | 'Deep Home Cleaning'
  | 'Plumbing & Electrical'
  | 'Salon & Grooming'
  | 'Appliance Repair';

export type CityTier =
  | 'All Cities'
  | 'Tier-1 Metros'
  | 'Tier-2 Hubs';

export type HouseholdType =
  | 'All Households'
  | 'Nuclear Working Couple'
  | 'Young Bachelor / Shared Flat'
  | 'Multi-Gen Family Home';

export type AcquisitionChannel =
  | 'All Channels'
  | 'Emergency / Search Intent'
  | 'Word of Mouth / Neighbour'
  | 'Social / Festival Campaign';

export type SourceChannel =
  | 'Reddit India'
  | 'Play Store'
  | 'App Store'
  | 'Trustpilot & Forums'
  | 'YouTube Comments'
  | 'UC Shareholder & DRHP';

export interface VerbatimQuote {
  id: string;
  quote: string;
  source: SourceChannel;
  authorContext: string;
  city: string;
  category: Exclude<ServiceCategory, 'All Categories'>;
  household: Exclude<HouseholdType, 'All Households'>;
  outcomeType: 'Repeat Returner' | 'Silent Non-Returner' | 'Active Churner';
  outsideAlternative?: string;
}

export interface DiscoveryQuestionAnswer {
  id: string;
  indexLabel: string;
  question: string;
  shortTitle: string;
  coreFinding: string;
  returnersBehavior: string;
  nonReturnersBehavior: string;
  categoryNuance: string;
  biasAdjustmentNote: string;
  quoteIds: string[];
}

export interface ThemeCluster {
  id: string;
  title: string;
  stage:
    | 'Post-Job Expectation'
    | 'Trigger & Timing'
    | 'Channel Habit'
    | 'Mental Model'
    | 'Trust & Friction';
  rawPublicSharePct: number;
  biasAdjustedImpactPct: number;
  repeatLiftDirection: 'Drives Repeat' | 'Causes Silent Churn' | 'Causes Active Churn';
  description: string;
  outsideAppBehavior: string;
  categoriesAffected: Exclude<ServiceCategory, 'All Categories'>[];
  citySkew: string;
  householdSkew: string;
  quoteIds: string[];
}

export interface OpportunityArea {
  id: string;
  title: string;
  categoryFocus: string;
  problemAddressed: string;
  customerSideMechanism: string;
  targetSegment: string;
  evidenceVolumeCount: number;
  crossSourceTriangulation: number;
  biasAdjustedConfidence: 'High' | 'Medium';
  estimated90DayLiftPP: string;
  cohortReachPct: number;
  implementationComplexity: 'Low' | 'Medium' | 'High';
  supportingThemeIds: string[];
  disconfirmingRisk: string;
  constraintsAudit: {
    noDiscountsOrCoupons: boolean;
    noMemberships: boolean;
    noPricingChanges: boolean;
    noPartnerPayOrMgmtChanges: boolean;
  };
}

export interface EvidenceLogEntry {
  id: string;
  timestamp: string;
  workflowStep:
    | '1. Gather'
    | '2. Thematic Coding'
    | '3. Bias Calibration'
    | '4. Insight Synthesis'
    | '5. Validation Audit';
  sourceChannel: SourceChannel | 'Live Web Grounding' | 'PM Batch Input';
  queryOrPrompt: string;
  rawExcerpt: string;
  sourceTitle: string;
  sourceUrl?: string;
  themeAssigned: string;
  biasAdjustmentApplied: string;
  validationStatus:
    | 'Triangulated (3+ Sources)'
    | 'Cross-Checked vs Filing'
    | 'Live Grounded Scan'
    | 'Batch Coded';
  confidenceNote: string;
  isLiveGenerated?: boolean;
}

export interface LiveScanResponse {
  executiveSummary: string;
  discoveredThemes: {
    theme: string;
    signalType: 'Returner Driver' | 'Silent Churn' | 'Active Friction';
    evidenceQuote: string;
    sourceAttribution: string;
    outsideAppAlternative: string;
  }[];
  biasAudit: {
    negativityBiasRisk: string;
    silentChurnTrace: string;
    calibrationAdjustment: string;
  };
  validationChecks: {
    claim: string;
    corroborationStatus: string;
    counterEvidenceFound: string;
  }[];
  opportunityImplication: {
    ideaTitle: string;
    customerSideMechanism: string;
    constraintCompliant: boolean;
    constraintReasoning: string;
  };
  groundingSources: { title: string; uri: string }[];
  newEvidenceEntries: EvidenceLogEntry[];
}

export interface BatchAnalysisResponse {
  batchSummary: string;
  rawComplaintRatioPct: number;
  silentChurnSignalRatioPct: number;
  biasCalibrationNote: string;
  codedItems: {
    snippet: string;
    detectedCategory: string;
    completionOutcome: 'Completed - Satisfied' | 'Completed - Mixed' | 'Defect / Redo';
    repeatIntentSignal: 'High Repeat Likelihood' | 'Silent Churn Risk' | 'Active Defection';
    outsideAppAlternative: string;
    coreTheme: string;
    biasWeightNote: string;
  }[];
  newEvidenceEntries: EvidenceLogEntry[];
}

export interface HypothesisValidationResponse {
  constraintPass: boolean;
  violatedConstraints: string[];
  silentChurnFitScore: 'Strong' | 'Moderate' | 'Weak';
  triangulationSummary: string;
  supportingEvidence: string[];
  disconfirmingRisks: string[];
  recommendedValidationExperiment: string;
  groundingSources: { title: string; uri: string }[];
  newEvidenceEntries: EvidenceLogEntry[];
}

export interface GoldenSetItem {
  id: string;
  source: SourceChannel;
  excerpt: string;
  humanLabel: string;
  aiLabel: string;
  agreed: boolean;
  failureOrCorrectionNote: string;
}

export interface AiRejectionCase {
  id: string;
  stage: string;
  aiClaim: string;
  whyRejected: string;
  pmCorrection: string;
}

export interface PrimaryInterview {
  id: string;
  segmentStatus: 'Repeater' | 'Non-Repeater';
  totalBookings: number;
  anchorCategory: string;
  nextNeedOrBooking: string;
  decisionAndFinding: string;
  postJobExpectation: string;
  otherNeedsAndWorkaround: string;
  mindsetAndSeparator: string;
}

export interface SurveyQuestionSummary {
  id: string;
  question: string;
  responsesCount: number;
  topFindings: { label: string; pct: number; count?: number }[];
  insightImplication: string;
}

export interface MetricDecompositionNode {
  id: string;
  branchName: string;
  formulaRole: string;
  customerSideControllable: 'High (Customer-Side)' | 'Moderate (Indirect)' | 'Non-Controllable (Supply/Pricing)';
  measurementProxy: string;
  segmentVariance: string;
  opportunityLink: string;
}

export interface MvpCarePlanResponse {
  completedJobSummary: string;
  selectedTool:
    | 'DIY_SAFE_GUIDE'
    | 'POST_JOB_MAINTENANCE_TIMELINE'
    | 'CATEGORY_BRIDGE_&_SYMPTOM_TRIAGE';
  toolSelectionRationale: string;
  antiOverNudgeVerdict: string;
  postJobAssetRecord: {
    assetName: string;
    likelyWorkCompleted: string[];
    checkAtHomeTip: string;
    nextRecommendedCheckWindow: string;
  };
  symptomTriage: {
    recommendedPath: 'Do It Yourself (No Booking Needed)' | 'Watch & Monitor First' | 'Specialist Worth Considering';
    honestReasoning: string;
    diyStepsIfApplicable: string[];
    ifSpecialistSelected: {
      exactCoreCategory: string;
      whatToInspectBeforeDeciding: string;
    };
  };
  ninetyDayWatchlist: {
    dayWindow: string;
    triggerCue: string;
    relevantTask: string;
    whyItMatters: string;
  }[];
  adjacentHomeAwarenessNote: string;
}

export interface MvpUserTestSession {
  id: string;
  participantProfile: string;
  taskAttempted: string;
  toolTriggered: string;
  whatWorked: string;
  frictionObserved: string;
  nextIterationChange: string;
}
