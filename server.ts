import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  BatchAnalysisResponse,
  EvidenceLogEntry,
  HypothesisValidationResponse,
  LiveScanResponse,
  MvpCarePlanResponse,
} from './src/types/discovery.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGroundingSources(response: unknown): { title: string; uri: string }[] {
  const res = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{
          web?: { uri?: string; title?: string };
        }>;
      };
    }>;
  };
  const chunks = res?.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const sources: { title: string; uri: string }[] = [];
  for (const c of chunks) {
    const uri = c?.web?.uri;
    const title = c?.web?.title;
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      sources.push({
        uri,
        title: title || uri,
      });
    }
  }
  return sources.slice(0, 10);
}

function makeTimestamp(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY')) {
    return {
      status: 500,
      message: 'Gemini API key is missing. Check the Settings > Secrets panel in AI Studio.',
    };
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'API key rejected or lacks permissions. Verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini rate limit reached. Please retry in a moment.',
    };
  }
  return { status: 500, message: msg || 'Discovery synthesis failed.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Live Public Discovery Scan (2-stage: Google Search grounding -> Structured Synthesis + Evidence Log)
  app.post('/api/discovery/scan', async (req, res) => {
    try {
      const { query, category, cityTier, sourceFocus } = req.body as {
        query?: string;
        category?: string;
        cityTier?: string;
        sourceFocus?: string;
      };

      if (!query || !query.trim()) {
        res.status(400).json({ error: 'Please provide a discovery question or search focus.' });
        return;
      }

      const ai = getAiClient();

      const searchPrompt = `You are a Consumer Growth PM researcher at Urban Company investigating why customers do or do not book a second service within 90 days of a completed anchor booking (excluding InstaHelp, redos, warranty claims, and refunds).
Search public Indian consumer discussions (Reddit r/india, r/bangalore, r/mumbai, r/delhi, Play Store / App Store reviews, Trustpilot, MouthShut, YouTube comments, Urban Company public shareholder letters / DRHP filings) for this research focus:
- Research Question: ${query.trim()}
- Service Category Focus: ${category || 'All Core Categories'}
- City Tier Focus: ${cityTier || 'Indian Metros & Tier-2'}
- Source Priority: ${sourceFocus || 'All Public Sources'}

Gather concrete observations about:
1. What customers expect once a booking finishes.
2. What triggers a repeat booking vs. silent non-return within 90 days.
3. Outside-app alternatives (local plumber/electrician/AC mechanic, society WhatsApp groups, MyGate/NoBroker, neighbours, family referrals).
4. Differences between 1-star service complaints vs. satisfied customers who simply never return.
5. Specific cited facts or metrics from public Urban Company filings/reviews where available.

Cite specific discussions, sentiment patterns, and concrete customer behaviors found in search results.`;

      const groundedResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: searchPrompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const groundedText = groundedResponse.text ?? '';
      const groundingSources = extractGroundingSources(groundedResponse);

      const synthesisPrompt = `Analyze the following grounded public research findings for Urban Company's 90-day repeat booking goal.
Remember the solution constraints: CANNOT offer discounts, coupons, or memberships, CANNOT change pricing, and CANNOT change what service professionals earn or how they are managed. Solutions must work strictly from the customer's side.

Research Query: ${query.trim()}
Category: ${category || 'All Core Categories'}
City Tier: ${cityTier || 'All Cities'}
Source Focus: ${sourceFocus || 'All Public Sources'}

Grounded Public Findings:
${groundedText}

Available Grounded URLs:
${groundingSources.map((s, idx) => `[${idx + 1}] ${s.title} - ${s.uri}`).join('\n')}

Synthesize rigorously. Explicitly separate loud 1-star selection bias from silent-churn signals (customers whose anchor booking went fine, yet never booked again within 90 days).`;

      const structuredResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: synthesisPrompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: { type: Type.STRING },
              discoveredThemes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    theme: { type: Type.STRING },
                    signalType: {
                      type: Type.STRING,
                      enum: ['Returner Driver', 'Silent Churn', 'Active Friction'],
                    },
                    evidenceQuote: { type: Type.STRING },
                    sourceAttribution: { type: Type.STRING },
                    outsideAppAlternative: { type: Type.STRING },
                  },
                  required: [
                    'theme',
                    'signalType',
                    'evidenceQuote',
                    'sourceAttribution',
                    'outsideAppAlternative',
                  ],
                },
              },
              biasAudit: {
                type: Type.OBJECT,
                properties: {
                  negativityBiasRisk: { type: Type.STRING },
                  silentChurnTrace: { type: Type.STRING },
                  calibrationAdjustment: { type: Type.STRING },
                },
                required: ['negativityBiasRisk', 'silentChurnTrace', 'calibrationAdjustment'],
              },
              validationChecks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    claim: { type: Type.STRING },
                    corroborationStatus: { type: Type.STRING },
                    counterEvidenceFound: { type: Type.STRING },
                  },
                  required: ['claim', 'corroborationStatus', 'counterEvidenceFound'],
                },
              },
              opportunityImplication: {
                type: Type.OBJECT,
                properties: {
                  ideaTitle: { type: Type.STRING },
                  customerSideMechanism: { type: Type.STRING },
                  constraintCompliant: { type: Type.BOOLEAN },
                  constraintReasoning: { type: Type.STRING },
                },
                required: [
                  'ideaTitle',
                  'customerSideMechanism',
                  'constraintCompliant',
                  'constraintReasoning',
                ],
              },
            },
            required: [
              'executiveSummary',
              'discoveredThemes',
              'biasAudit',
              'validationChecks',
              'opportunityImplication',
            ],
          },
        },
      });

      const parsed = JSON.parse((structuredResponse.text ?? '{}').trim()) as Omit<
        LiveScanResponse,
        'groundingSources' | 'newEvidenceEntries'
      >;

      const now = makeTimestamp();
      const topSource = groundingSources[0];
      const newEvidenceEntries: EvidenceLogEntry[] = (parsed.discoveredThemes || [])
        .slice(0, 3)
        .map((t, i) => ({
          id: `EV-LIVE-${Date.now()}-${i + 1}`,
          timestamp: now,
          workflowStep:
            i === 0 ? '1. Gather' : i === 1 ? '3. Bias Calibration' : '5. Validation Audit',
          sourceChannel: 'Live Web Grounding',
          queryOrPrompt: query.trim(),
          rawExcerpt: t.evidenceQuote,
          sourceTitle: groundingSources[i]?.title || t.sourceAttribution || 'Public Web Grounding',
          sourceUrl: groundingSources[i]?.uri || topSource?.uri,
          themeAssigned: `${t.theme} (${t.signalType})`,
          biasAdjustmentApplied: parsed.biasAudit.calibrationAdjustment,
          validationStatus: 'Live Grounded Scan',
          confidenceNote:
            parsed.validationChecks?.[i]?.corroborationStatus ||
            'Grounded via live Google Search retrieval',
          isLiveGenerated: true,
        }));

      const payload: LiveScanResponse = {
        ...parsed,
        groundingSources,
        newEvidenceEntries,
      };

      res.json(payload);
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 2. Batch Feedback Analyzer
  app.post('/api/discovery/analyze-batch', async (req, res) => {
    try {
      const { rawText, sourceChannel, category } = req.body as {
        rawText?: string;
        sourceChannel?: string;
        category?: string;
      };

      if (!rawText || rawText.trim().length < 20) {
        res
          .status(400)
          .json({ error: 'Paste at least a few lines of public reviews or comments to analyze.' });
        return;
      }

      const ai = getAiClient();

      const prompt = `You are an AI discovery pipeline analyzing raw public user feedback for Urban Company's 90-day repeat booking goal.
Source Channel: ${sourceChannel || 'Mixed Public Reviews'}
Category Context: ${category || 'All Core Categories'}

Raw Feedback Batch:
"""
${rawText.slice(0, 12000)}
"""

Perform thematic coding AND bias calibration:
1. Distinguish loud 1-star defect/redo complaints (which over-index in public reviews) from structural "Silent Churn" indicators (satisfied or mixed completed jobs where the customer has no trigger, mental model, or habit to book another UC service in 90 days, or shifts to a local technician / society WhatsApp group).
2. Code individual distinct snippets/comments found in the input.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              batchSummary: { type: Type.STRING },
              rawComplaintRatioPct: { type: Type.NUMBER },
              silentChurnSignalRatioPct: { type: Type.NUMBER },
              biasCalibrationNote: { type: Type.STRING },
              codedItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    snippet: { type: Type.STRING },
                    detectedCategory: { type: Type.STRING },
                    completionOutcome: {
                      type: Type.STRING,
                      enum: ['Completed - Satisfied', 'Completed - Mixed', 'Defect / Redo'],
                    },
                    repeatIntentSignal: {
                      type: Type.STRING,
                      enum: ['High Repeat Likelihood', 'Silent Churn Risk', 'Active Defection'],
                    },
                    outsideAppAlternative: { type: Type.STRING },
                    coreTheme: { type: Type.STRING },
                    biasWeightNote: { type: Type.STRING },
                  },
                  required: [
                    'snippet',
                    'detectedCategory',
                    'completionOutcome',
                    'repeatIntentSignal',
                    'outsideAppAlternative',
                    'coreTheme',
                    'biasWeightNote',
                  ],
                },
              },
            },
            required: [
              'batchSummary',
              'rawComplaintRatioPct',
              'silentChurnSignalRatioPct',
              'biasCalibrationNote',
              'codedItems',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as Omit<
        BatchAnalysisResponse,
        'newEvidenceEntries'
      >;
      const now = makeTimestamp();
      const newEvidenceEntries: EvidenceLogEntry[] = (parsed.codedItems || [])
        .slice(0, 3)
        .map((item, idx) => ({
          id: `EV-BATCH-${Date.now()}-${idx + 1}`,
          timestamp: now,
          workflowStep: idx === 0 ? '2. Thematic Coding' : '3. Bias Calibration',
          sourceChannel: 'PM Batch Input',
          queryOrPrompt: `Batch code (${sourceChannel || 'Public Text'} · ${category || 'Core'})`,
          rawExcerpt: item.snippet,
          sourceTitle: `${sourceChannel || 'Public Feedback'} Batch`,
          themeAssigned: `${item.coreTheme} · ${item.repeatIntentSignal}`,
          biasAdjustmentApplied: item.biasWeightNote,
          validationStatus: 'Batch Coded',
          confidenceNote: `Outside-app alternative coded: ${item.outsideAppAlternative}`,
          isLiveGenerated: true,
        }));

      res.json({ ...parsed, newEvidenceEntries } satisfies BatchAnalysisResponse);
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 3. Hypothesis & Constraint Validator
  app.post('/api/discovery/validate-hypothesis', async (req, res) => {
    try {
      const { hypothesis, targetCategory } = req.body as {
        hypothesis?: string;
        targetCategory?: string;
      };

      if (!hypothesis || !hypothesis.trim()) {
        res.status(400).json({ error: 'Enter a customer-side hypothesis or opportunity to audit.' });
        return;
      }

      const ai = getAiClient();

      const searchRes = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Evaluate real-world Indian consumer behavior around home services (Urban Company, local technicians, society WhatsApp groups) for this proposed customer-side product idea aimed at increasing 90-day repeat bookings in ${targetCategory || 'Core Categories'}:
"${hypothesis.trim()}"
Search for relevant consumer behaviors, maintenance habits, or competitor experiences in India.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const groundingSources = extractGroundingSources(searchRes);
      const contextNotes = searchRes.text ?? '';

      const auditRes = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Audit this proposed Urban Company 90-day repeat booking intervention:
Hypothesis: "${hypothesis.trim()}"
Target Category: ${targetCategory || 'All Core Categories'}

Hard Constraints (ALL must be respected):
1. NO discounts, coupons, cashback, or referral credits.
2. NO paid or free memberships / subscriptions (e.g. Plus).
3. NO pricing changes (surge, base price, visit fees).
4. NO changes to what service professionals earn, incentives, training, or partner management.
Must work strictly from the customer's side (UX, post-booking memory, triggers, household context, cross-category discovery, trust clarity).

Web context:
${contextNotes}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              constraintPass: { type: Type.BOOLEAN },
              violatedConstraints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              silentChurnFitScore: {
                type: Type.STRING,
                enum: ['Strong', 'Moderate', 'Weak'],
              },
              triangulationSummary: { type: Type.STRING },
              supportingEvidence: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              disconfirmingRisks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendedValidationExperiment: { type: Type.STRING },
            },
            required: [
              'constraintPass',
              'violatedConstraints',
              'silentChurnFitScore',
              'triangulationSummary',
              'supportingEvidence',
              'disconfirmingRisks',
              'recommendedValidationExperiment',
            ],
          },
        },
      });

      const parsed = JSON.parse((auditRes.text ?? '{}').trim()) as Omit<
        HypothesisValidationResponse,
        'groundingSources' | 'newEvidenceEntries'
      >;

      const now = makeTimestamp();
      const newEvidenceEntries: EvidenceLogEntry[] = [
        {
          id: `EV-AUDIT-${Date.now()}`,
          timestamp: now,
          workflowStep: '5. Validation Audit',
          sourceChannel: 'Live Web Grounding',
          queryOrPrompt: `Hypothesis audit: ${hypothesis.trim().slice(0, 120)}`,
          rawExcerpt: parsed.triangulationSummary,
          sourceTitle: groundingSources[0]?.title || 'Constraint & Behavioral Grounding',
          sourceUrl: groundingSources[0]?.uri,
          themeAssigned: `Constraint Pass: ${parsed.constraintPass ? 'Yes' : 'No'} · Silent Churn Fit: ${parsed.silentChurnFitScore}`,
          biasAdjustmentApplied:
            'Checked against non-discount behavioral drivers and silent-churn triggers.',
          validationStatus: 'Live Grounded Scan',
          confidenceNote:
            parsed.disconfirmingRisks[0] || 'Audited against hard PM constraints.',
          isLiveGenerated: true,
        },
      ];

      res.json({
        ...parsed,
        groundingSources,
        newEvidenceEntries,
      } satisfies HypothesisValidationResponse);
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 4. Part 5 Deployed AI-Native Customer MVP: Post-Service Home Care & Triage Companion
  app.post('/api/mvp/home-care-plan', async (req, res) => {
    try {
      const { completedService, cityAndDwelling, followUpIssue, homeContextNote } = req.body as {
        completedService?: string;
        cityAndDwelling?: string;
        followUpIssue?: string;
        homeContextNote?: string;
      };

      if (!completedService || !completedService.trim()) {
        res.status(400).json({ error: 'Please specify the service you recently completed.' });
        return;
      }

      const ai = getAiClient();

      const prompt = `You are "HomeCare Companion", a strictly customer-side post-service AI assistant for Indian households.
IMPORTANT GUARDRAILS:
- You DO NOT book services, DO NOT message Urban Company or professionals, DO NOT access or modify any customer account, and DO NOT scrape Urban Company.
- You NEVER offer discounts, coupons, memberships, or pricing quotes.
- You NEVER nudge customers toward paid services they do not need. If a follow-up issue is trivial or safe for DIY (e.g., pouring drain cleaner, wiping fan blades, spot-cleaning a minor spill, tightening a loose screw), honestly recommend "Do It Yourself (No Booking Needed)" with safe DIY steps! Only suggest a specialist category when the issue genuinely involves electrical/gas safety, concealed plumbing, internal appliance fault, or heavy equipment.

Customer Input:
- Recently Completed Service: ${completedService.trim()}
- City & Dwelling Context: ${cityAndDwelling || 'Urban Indian Apartment (2BHK)'}
- Minor Follow-Up Issue / Home Question: ${followUpIssue?.trim() || 'None specific yet—just finished the job and want to know what to track next.'}
- Additional Context: ${homeContextNote?.trim() || 'None'}

Choose ONE primary tool mode that best fits the customer's situation:
- "DIY_SAFE_GUIDE": when the follow-up issue is simple/safe DIY and booking a pro would be unnecessary over-nudging.
- "POST_JOB_MAINTENANCE_TIMELINE": when there is no acute follow-up symptom and the highest value is turning the completed job into a clear Home Care Record + realistic 30/60/90-day seasonal watchlist.
- "CATEGORY_BRIDGE_&_SYMPTOM_TRIAGE": when the customer describes a genuine technical/cross-category symptom (e.g., tripping MCB, dripping AC indoor unit, heavy grease chimney, bathroom hard-water descaling) that warrants clear diagnostic triage before deciding whether to inspect or book a core category.

Respond cleanly in JSON matching the schema.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              completedJobSummary: { type: Type.STRING },
              selectedTool: {
                type: Type.STRING,
                enum: [
                  'DIY_SAFE_GUIDE',
                  'POST_JOB_MAINTENANCE_TIMELINE',
                  'CATEGORY_BRIDGE_&_SYMPTOM_TRIAGE',
                ],
              },
              toolSelectionRationale: { type: Type.STRING },
              antiOverNudgeVerdict: { type: Type.STRING },
              postJobAssetRecord: {
                type: Type.OBJECT,
                properties: {
                  assetName: { type: Type.STRING },
                  likelyWorkCompleted: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  checkAtHomeTip: { type: Type.STRING },
                  nextRecommendedCheckWindow: { type: Type.STRING },
                },
                required: [
                  'assetName',
                  'likelyWorkCompleted',
                  'checkAtHomeTip',
                  'nextRecommendedCheckWindow',
                ],
              },
              symptomTriage: {
                type: Type.OBJECT,
                properties: {
                  recommendedPath: {
                    type: Type.STRING,
                    enum: [
                      'Do It Yourself (No Booking Needed)',
                      'Watch & Monitor First',
                      'Specialist Worth Considering',
                    ],
                  },
                  honestReasoning: { type: Type.STRING },
                  diyStepsIfApplicable: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  ifSpecialistSelected: {
                    type: Type.OBJECT,
                    properties: {
                      exactCoreCategory: { type: Type.STRING },
                      whatToInspectBeforeDeciding: { type: Type.STRING },
                    },
                    required: ['exactCoreCategory', 'whatToInspectBeforeDeciding'],
                  },
                },
                required: [
                  'recommendedPath',
                  'honestReasoning',
                  'diyStepsIfApplicable',
                  'ifSpecialistSelected',
                ],
              },
              ninetyDayWatchlist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayWindow: { type: Type.STRING },
                    triggerCue: { type: Type.STRING },
                    relevantTask: { type: Type.STRING },
                    whyItMatters: { type: Type.STRING },
                  },
                  required: ['dayWindow', 'triggerCue', 'relevantTask', 'whyItMatters'],
                },
              },
              adjacentHomeAwarenessNote: { type: Type.STRING },
            },
            required: [
              'completedJobSummary',
              'selectedTool',
              'toolSelectionRationale',
              'antiOverNudgeVerdict',
              'postJobAssetRecord',
              'symptomTriage',
              'ninetyDayWatchlist',
              'adjacentHomeAwarenessNote',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as MvpCarePlanResponse;
      res.json(parsed);
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Discovery Engine & HomeCare MVP server running on http://localhost:${port}`);
  });
}

startServer();
