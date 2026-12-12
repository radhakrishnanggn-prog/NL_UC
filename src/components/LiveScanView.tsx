import React, { useState } from 'react';
import { ExternalLink, Loader2, Search, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import type {
  BatchAnalysisResponse,
  CityTier,
  EvidenceLogEntry,
  LiveScanResponse,
  ServiceCategory,
} from '../types/discovery';

interface LiveScanViewProps {
  defaultCategory: ServiceCategory;
  defaultCityTier: CityTier;
  onAddEvidenceEntries: (entries: EvidenceLogEntry[]) => void;
  onOpenEvidenceLog: () => void;
}

const PRESET_QUERIES = [
  {
    label: 'AC Anchor -> 90d Drop-off',
    query:
      'Why do Urban Company AC service customers in Indian metros not book a second home service within 90 days? What do Reddit and Play Store reviews say about post-service expectations and local alternatives?',
  },
  {
    label: 'WhatsApp & Local Technician Shift',
    query:
      'How do residents in Bengaluru, Mumbai, and Delhi NCR apartments choose between Urban Company and society WhatsApp group plumbers or electricians for follow-up home repairs?',
  },
  {
    label: 'Deep Cleaning & Maintenance Frequency',
    query:
      'What do Indian YouTube comments and Reddit household threads reveal about when people decide to book deep cleaning, chimney, or sofa cleaning again after a first visit?',
  },
  {
    label: 'UC Shareholder Repeat Drivers',
    query:
      'What do Urban Company public shareholder letters, DRHP, and earnings commentary say about repeat customer NTV, core categories, and multi-category adoption?',
  },
];

const SAMPLE_RAW_BATCH = `[Play Store 4★ - Bengaluru] AC foam-jet service was super clean and technician was punctual. Only issue is 6 weeks later my husband wanted to know if gas top-up or only filter cleaning was done and the invoice PDF doesn't show pressure readings or when to service next.
[Reddit r/mumbai] Wait UC does plumbing and chimney cleaning too?? Honestly I only open it once a year in April for AC, rest of the year we just ping our society WhatsApp group for a local electrician.
[Trustpilot 1★ - Delhi] Technician quoted ₹4,200 for washing machine PCB replacement after taking ₹249 inspection fee. Got our neighbourhood mechanic to fix a loose wire for ₹300.
[Play Store 3★ - Pune] Wanted to book for bathroom tap leaking + geyser slow heating. Wasn't sure if I should book plumber or appliance repair so I didn't risk double visit charges and called my watchman's plumber instead.
[YouTube Comment] Used UC deep cleaning before shifting into our Gurgaon 3BHK—worked great! Now after 2 months we don't know if sofa shampooing or kitchen chimney needs quarterly care or yearly.`;

export const LiveScanView: React.FC<LiveScanViewProps> = ({
  defaultCategory,
  defaultCityTier,
  onAddEvidenceEntries,
  onOpenEvidenceLog,
}) => {
  const [mode, setMode] = useState<'web_scan' | 'batch_coder'>('web_scan');

  // Web scan state
  const [query, setQuery] = useState(PRESET_QUERIES[0].query);
  const [category, setCategory] = useState<string>(defaultCategory);
  const [cityTier, setCityTier] = useState<string>(defaultCityTier);
  const [sourceFocus, setSourceFocus] = useState<string>('All Public Sources');
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<LiveScanResponse | null>(null);

  // Batch coder state
  const [rawText, setRawText] = useState('');
  const [batchChannel, setBatchChannel] = useState('Play Store & Reddit Mix');
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchResult, setBatchResult] = useState<BatchAnalysisResponse | null>(null);

  const [lastLoggedCount, setLastLoggedCount] = useState<number>(0);

  async function handleRunLiveScan(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setScanLoading(true);
    setScanError(null);
    setLastLoggedCount(0);

    try {
      const res = await fetch('/api/discovery/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, category, cityTier, sourceFocus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to run discovery scan.');
      }
      const typed = data as LiveScanResponse;
      setScanResult(typed);
      if (typed.newEvidenceEntries?.length) {
        onAddEvidenceEntries(typed.newEvidenceEntries);
        setLastLoggedCount(typed.newEvidenceEntries.length);
      }
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unable to complete live scan.');
    } finally {
      setScanLoading(false);
    }
  }

  async function handleRunBatchAnalysis(e: React.FormEvent) {
    e.preventDefault();
    if (!rawText.trim()) return;
    setBatchLoading(true);
    setBatchError(null);
    setLastLoggedCount(0);

    try {
      const res = await fetch('/api/discovery/analyze-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText, sourceChannel: batchChannel, category }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to code feedback batch.');
      }
      const typed = data as BatchAnalysisResponse;
      setBatchResult(typed);
      if (typed.newEvidenceEntries?.length) {
        onAddEvidenceEntries(typed.newEvidenceEntries);
        setLastLoggedCount(typed.newEvidenceEntries.length);
      }
    } catch (err) {
      setBatchError(err instanceof Error ? err.message : 'Unable to analyze batch.');
    } finally {
      setBatchLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header + Mode Switcher */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-teal-800">
            Live AI Workflow · Gather, Code, Calibrate & Validate
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Run Public Discovery Scans & Thematic Coding
          </h1>
          <p className="text-sm text-slate-600">
            Query live public web sources with Google Search grounding or paste raw feedback batches.
            Every run executes bias calibration and appends verified rows to your AI Evidence Log.
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 shrink-0 self-start">
          <button
            type="button"
            onClick={() => setMode('web_scan')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'web_scan'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Live Web Grounding Scan
          </button>
          <button
            type="button"
            onClick={() => setMode('batch_coder')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'batch_coder'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Raw Feedback Batch Coder
          </button>
        </div>
      </section>

      {lastLoggedCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50/70 px-4 py-3 text-sm text-teal-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
            <span>
              Appended <strong className="font-mono">{lastLoggedCount}</strong> newly grounded
              entries to the AI Evidence Log.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenEvidenceLog}
            className="text-xs font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-950 cursor-pointer"
          >
            Inspect in Evidence Log
          </button>
        </div>
      )}

      {mode === 'web_scan' ? (
        <div className="space-y-6">
          <form
            onSubmit={handleRunLiveScan}
            className="rounded-lg border border-slate-200 bg-white p-6 space-y-5"
          >
            <div className="space-y-2">
              <label htmlFor="discovery-query" className="block text-xs font-medium text-slate-700">
                Research Question or Public Conversation Probe
              </label>
              <textarea
                id="discovery-query"
                rows={3}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about post-booking expectations, WhatsApp alternatives, category mental silos..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-slate-500">Presets:</span>
                {PRESET_QUERIES.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setQuery(p.query)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="scan-category" className="block text-xs font-medium text-slate-700">
                  Service Category Focus
                </label>
                <select
                  id="scan-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  <option value="All Categories">All Core Categories</option>
                  <option value="AC Service & Repair">AC Service & Repair</option>
                  <option value="Deep Home Cleaning">Deep Home Cleaning</option>
                  <option value="Plumbing & Electrical">Plumbing & Electrical</option>
                  <option value="Salon & Grooming">Salon & Grooming</option>
                  <option value="Appliance Repair">Appliance Repair</option>
                </select>
              </div>
              <div>
                <label htmlFor="scan-city" className="block text-xs font-medium text-slate-700">
                  City Tier Focus
                </label>
                <select
                  id="scan-city"
                  value={cityTier}
                  onChange={(e) => setCityTier(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  <option value="All Cities">Pan-India (Tier-1 & Tier-2)</option>
                  <option value="Tier-1 Metros">Tier-1 Metros (BLR, MUM, DEL, HYD)</option>
                  <option value="Tier-2 Hubs">Tier-2 Hubs (PUN, JAI, AMD, CHN)</option>
                </select>
              </div>
              <div>
                <label htmlFor="scan-source" className="block text-xs font-medium text-slate-700">
                  Source Channel Priority
                </label>
                <select
                  id="scan-source"
                  value={sourceFocus}
                  onChange={(e) => setSourceFocus(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  <option value="All Public Sources">All Public Sources</option>
                  <option value="Reddit India City Subreddits">Reddit India City Subreddits</option>
                  <option value="Play Store & App Store Reviews">
                    Play Store & App Store Reviews
                  </option>
                  <option value="Trustpilot & Consumer Forums">
                    Trustpilot & Consumer Forums
                  </option>
                  <option value="UC Shareholder Letters & DRHP">
                    UC Shareholder Letters & DRHP
                  </option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">
                Uses Gemini Google Search grounding + bias-aware structured synthesis.
              </p>
              <button
                type="submit"
                disabled={scanLoading || !query.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {scanLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Scanning Public Sources...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    Run Grounded Scan
                  </>
                )}
              </button>
            </div>
          </form>

          {scanError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <span>{scanError}</span>
            </div>
          )}

          {scanResult && (
            <div className="space-y-6">
              {/* Executive Synthesis */}
              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                  <h2 className="text-base font-semibold text-slate-900">
                    Grounded Discovery Synthesis
                  </h2>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {scanResult.groundingSources.length} web sources retrieved
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {scanResult.executiveSummary}
                </p>

                {/* Discovered Themes */}
                <div className="pt-2 space-y-3">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                    Coded Themes & Outside-App Alternatives
                  </h3>
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {scanResult.discoveredThemes.map((item, idx) => (
                      <div key={idx} className="p-4 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span
                            className={`font-medium ${
                              item.signalType === 'Returner Driver'
                                ? 'text-teal-800'
                                : item.signalType === 'Silent Churn'
                                  ? 'text-amber-800'
                                  : 'text-rose-800'
                            }`}
                          >
                            {item.signalType}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.sourceAttribution}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900">{item.theme}</p>
                        <p className="text-sm italic text-slate-600">"{item.evidenceQuote}"</p>
                        <p className="text-xs text-slate-500">
                          Outside-app alternative:{' '}
                          <span className="text-slate-700">{item.outsideAppAlternative}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bias Audit + Constraint-Safe Opportunity */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
                  <h3 className="text-base font-semibold text-slate-900">
                    Bias & Silent-Churn Calibration
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="text-xs font-medium text-rose-800">Negativity Bias Check</p>
                      <p className="mt-0.5 text-slate-600">
                        {scanResult.biasAudit.negativityBiasRisk}
                      </p>
                    </div>
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs font-medium text-amber-800">Silent Non-Returner Trace</p>
                      <p className="mt-0.5 text-slate-600">
                        {scanResult.biasAudit.silentChurnTrace}
                      </p>
                    </div>
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs font-medium text-teal-800">Calibration Applied</p>
                      <p className="mt-0.5 text-slate-600">
                        {scanResult.biasAudit.calibrationAdjustment}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      Customer-Side Opportunity Implication
                    </h3>
                    <span
                      className={`text-xs font-semibold ${
                        scanResult.opportunityImplication.constraintCompliant
                          ? 'text-teal-800'
                          : 'text-rose-800'
                      }`}
                    >
                      {scanResult.opportunityImplication.constraintCompliant
                        ? 'Constraint-Compliant'
                        : 'Constraint Flagged'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {scanResult.opportunityImplication.ideaTitle}
                  </p>
                  <p className="text-sm text-slate-600">
                    {scanResult.opportunityImplication.customerSideMechanism}
                  </p>
                  <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
                    Constraint audit: {scanResult.opportunityImplication.constraintReasoning}
                  </p>
                </div>
              </div>

              {/* Grounded URLs & Validation Checks */}
              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                <h3 className="text-base font-semibold text-slate-900">
                  Validation & Grounded Public Sources
                </h3>
                <div className="divide-y divide-slate-100">
                  {scanResult.validationChecks.map((v, idx) => (
                    <div key={idx} className="py-3 text-sm space-y-1">
                      <p className="font-medium text-slate-900">{v.claim}</p>
                      <p className="text-xs text-slate-600">
                        Corroboration: {v.corroborationStatus} · Counter-evidence:{' '}
                        {v.counterEvidenceFound}
                      </p>
                    </div>
                  ))}
                </div>
                {scanResult.groundingSources.length > 0 && (
                  <div className="border-t border-slate-100 pt-4">
                    <p className="text-xs font-medium text-slate-500 mb-2">
                      Retrieved Grounding Citations
                    </p>
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {scanResult.groundingSources.map((src) => (
                        <li key={src.uri}>
                          <a
                            href={src.uri}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-teal-800 hover:underline truncate max-w-full"
                          >
                            <ExternalLink className="h-3 w-3 shrink-0" />
                            <span className="truncate">{src.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Batch Coder Mode */
        <div className="space-y-6">
          <form
            onSubmit={handleRunBatchAnalysis}
            className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="raw-batch" className="text-xs font-medium text-slate-700">
                Paste Public Reviews, Reddit Thread Excerpts, or YouTube Comments
              </label>
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_RAW_BATCH)}
                className="text-xs font-medium text-teal-800 hover:underline cursor-pointer"
              >
                Load Sample Multi-Source Batch
              </button>
            </div>
            <textarea
              id="raw-batch"
              rows={7}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste raw public customer comments here (one or more reviews per line)..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <label htmlFor="batch-channel" className="text-xs font-medium text-slate-600">
                  Source Channel:
                </label>
                <select
                  id="batch-channel"
                  value={batchChannel}
                  onChange={(e) => setBatchChannel(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  <option value="Play Store & Reddit Mix">Play Store & Reddit Mix</option>
                  <option value="Play Store Reviews">Play Store Reviews</option>
                  <option value="App Store Reviews">App Store Reviews</option>
                  <option value="Reddit India Subreddits">Reddit India Subreddits</option>
                  <option value="Trustpilot & Forums">Trustpilot & Forums</option>
                  <option value="YouTube Comments">YouTube Comments</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={batchLoading || rawText.trim().length < 20}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {batchLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Coding & Calibrating...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4" />
                    Code Feedback Batch
                  </>
                )}
              </button>
            </div>
          </form>

          {batchError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <span>{batchError}</span>
            </div>
          )}

          {batchResult && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-3">
                <div className="bg-white p-4">
                  <p className="text-xs text-slate-500">Raw Defect Complaint Ratio</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-rose-700 tabular-nums">
                    {batchResult.rawComplaintRatioPct}%
                  </p>
                </div>
                <div className="bg-white p-4">
                  <p className="text-xs text-slate-500">Silent-Churn Signal Ratio</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-amber-700 tabular-nums">
                    {batchResult.silentChurnSignalRatioPct}%
                  </p>
                </div>
                <div className="bg-white p-4">
                  <p className="text-xs text-slate-500">Items Coded</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {batchResult.codedItems.length}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                <h3 className="text-base font-semibold text-slate-900">
                  Batch Calibration Summary
                </h3>
                <p className="text-sm text-slate-700">{batchResult.batchSummary}</p>
                <p className="text-xs text-slate-500 border-t border-slate-100 pt-3">
                  Bias adjustment: {batchResult.biasCalibrationNote}
                </p>

                <div className="overflow-x-auto border-t border-slate-200 pt-4">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="pb-2 pr-4 font-medium">Excerpt</th>
                        <th className="pb-2 pr-4 font-medium">Category</th>
                        <th className="pb-2 pr-4 font-medium">Repeat Signal</th>
                        <th className="pb-2 pr-4 font-medium">Outside-App Alt</th>
                        <th className="pb-2 font-medium">Bias Weighting</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {batchResult.codedItems.map((item, i) => (
                        <tr key={i}>
                          <td className="py-3 pr-4 text-slate-800 max-w-xs">{item.snippet}</td>
                          <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">
                            {item.detectedCategory}
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap font-medium text-slate-900">
                            {item.repeatIntentSignal}
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{item.outsideAppAlternative}</td>
                          <td className="py-3 text-slate-600">{item.biasWeightNote}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
