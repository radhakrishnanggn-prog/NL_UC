import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, RotateCcw, Search } from 'lucide-react';
import { AI_REJECTION_CASES, GOLDEN_SET_ITEMS } from '../data/primaryResearchAndStrategy';
import type { EvidenceLogEntry } from '../types/discovery';

interface EvidenceLogViewProps {
  entries: EvidenceLogEntry[];
  onResetLog: () => void;
  onExportCsv: () => void;
  onExportMarkdown: () => void;
}

const WORKFLOW_STEPS = [
  'All Steps',
  '1. Gather',
  '2. Thematic Coding',
  '3. Bias Calibration',
  '4. Insight Synthesis',
  '5. Validation Audit',
] as const;

export const EvidenceLogView: React.FC<EvidenceLogViewProps> = ({
  entries,
  onResetLog,
  onExportCsv,
  onExportMarkdown,
}) => {
  const [subTab, setSubTab] = useState<'provenance' | 'golden_set' | 'rejections'>('provenance');
  const [stepFilter, setStepFilter] = useState<string>('All Steps');
  const [searchText, setSearchText] = useState('');
  const [onlyLive, setOnlyLive] = useState(false);
  const [goldenFilter, setGoldenFilter] = useState<'all' | 'agreed' | 'disagreed'>('all');

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (stepFilter !== 'All Steps' && entry.workflowStep !== stepFilter) return false;
      if (onlyLive && !entry.isLiveGenerated) return false;
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const haystack =
          `${entry.id} ${entry.sourceChannel} ${entry.queryOrPrompt} ${entry.rawExcerpt} ${entry.themeAssigned} ${entry.biasAdjustmentApplied}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [entries, stepFilter, onlyLive, searchText]);

  const liveCount = entries.filter((e) => e.isLiveGenerated).length;

  const agreedCount = GOLDEN_SET_ITEMS.filter((g) => g.agreed).length;
  const agreementPct = Math.round((agreedCount / GOLDEN_SET_ITEMS.length) * 100);
  const filteredGolden = GOLDEN_SET_ITEMS.filter((g) => {
    if (goldenFilter === 'agreed') return g.agreed;
    if (goldenFilter === 'disagreed') return !g.agreed;
    return true;
  });

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-teal-800">
            Deliverable · Auditable AI Evidence Log
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Provenance Trail, 20-Item Golden Set & AI Corrections
          </h1>
          <p className="text-sm text-slate-600">
            Complete record of sources analyzed (1,840 public records + 11 survey responses + 6
            interviews), 20 hand-labeled validation items, and 3 explicit PM rejections of AI
            output.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="/deliverables/NL_UrbanCompany.pdf"
            download="NL_UrbanCompany.pdf"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            10-Slide Deck (PDF)
          </a>
          <a
            href="/deliverables/UC_AI_Evidence_Log.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Public Log Doc
          </a>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export Full Log (.md)
          </button>
          {liveCount > 0 && (
            <button
              type="button"
              onClick={onResetLog}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:text-rose-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Live Entries
            </button>
          )}
        </div>
      </section>

      {/* Sub-tabs */}
      <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setSubTab('provenance')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            subTab === 'provenance'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Provenance Trail ({entries.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('golden_set')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            subTab === 'golden_set'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          20-Item Golden Set ({agreementPct}% Agreement)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('rejections')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            subTab === 'rejections'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Rejected AI Outputs ({AI_REJECTION_CASES.length})
        </button>
      </div>

      {subTab === 'provenance' && (
        <div className="space-y-6">
          {/* Filter Toolbar */}
          <section className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {WORKFLOW_STEPS.map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setStepFilter(step)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    stepFilter === step
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {step}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={onlyLive}
                  onChange={(e) => setOnlyLive(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                Live AI runs only ({liveCount})
              </label>

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Filter excerpts or themes..."
                  className="w-56 rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Log Entries List */}
          <section className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-medium text-slate-800">
                  No evidence entries match the current filters.
                </p>
                <p className="text-xs text-slate-500">
                  Clear the search query or run a Live AI Scan to populate new grounded entries.
                </p>
              </div>
            ) : (
              filtered.map((entry) => (
                <article key={entry.id} className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-medium text-slate-800">{entry.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-teal-800">{entry.workflowStep}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.sourceChannel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.validationStatus}</span>
                      {entry.isLiveGenerated && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-900">Live Session Run</span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {entry.timestamp}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-slate-500">
                      Prompt / Query:{' '}
                      <span className="font-mono text-slate-700">{entry.queryOrPrompt}</span>
                    </p>
                    <p className="text-sm leading-relaxed text-slate-900">"{entry.rawExcerpt}"</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-1 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">Theme Assigned: </span>
                      <span className="font-medium text-slate-800">{entry.themeAssigned}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Bias Calibration: </span>
                      <span className="text-slate-700">{entry.biasAdjustmentApplied}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Validation Note: </span>
                      <span className="text-slate-700">{entry.confidenceNote}</span>
                    </div>
                  </div>

                  {(entry.sourceUrl || entry.sourceTitle) && (
                    <div className="pt-1 text-xs">
                      {entry.sourceUrl ? (
                        <a
                          href={entry.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-teal-800 hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>{entry.sourceTitle}</span>
                        </a>
                      ) : (
                        <span className="text-slate-500">Source: {entry.sourceTitle}</span>
                      )}
                    </div>
                  )}
                </article>
              ))
            )}
          </section>
        </div>
      )}

      {subTab === 'golden_set' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-3">
            <div className="bg-white p-5">
              <p className="text-xs text-slate-500">Hand-Labeled Golden Set Size</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {GOLDEN_SET_ITEMS.length} items
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs text-slate-500">Human–AI Classification Agreement</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-teal-800 tabular-nums">
                {agreedCount}/{GOLDEN_SET_ITEMS.length} ({agreementPct}%)
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs text-slate-500">Engine Failure Cases Diagnosed</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-rose-700 tabular-nums">
                {GOLDEN_SET_ITEMS.length - agreedCount} failures
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Golden Set Calibration Table (Human vs. AI Engine)
                </h2>
                <p className="text-xs text-slate-500">
                  Failures clustered around positive-sentiment 12-month horizons (GS-11), DIY brand
                  mentions (GS-17), and SKU diagnostic confusion (GS-07).
                </p>
              </div>
              <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
                {(['all', 'agreed', 'disagreed'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setGoldenFilter(f)}
                    className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                      goldenFilter === f
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {f === 'disagreed' ? 'Failures Only (3)' : f}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Excerpt & Source</th>
                    <th className="px-4 py-3 font-medium">Hand-Labeled Truth</th>
                    <th className="px-4 py-3 font-medium">AI Engine Label</th>
                    <th className="px-4 py-3 font-medium">Match / Audit Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredGolden.map((g) => (
                    <tr key={g.id} className={!g.agreed ? 'bg-rose-50/40' : ''}>
                      <td className="px-4 py-3 font-mono font-medium text-slate-700 whitespace-nowrap">
                        {g.id}
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        <p className="text-slate-900">"{g.excerpt}"</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{g.source}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{g.humanLabel}</td>
                      <td className="px-4 py-3 text-slate-700">{g.aiLabel}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-semibold ${
                            g.agreed ? 'text-teal-800' : 'text-rose-800'
                          }`}
                        >
                          {g.agreed ? 'Agreed' : 'Failed'}
                        </span>
                        <p className="mt-0.5 text-slate-600">{g.failureOrCorrectionNote}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'rejections' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
            <div className="px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Places Where AI Output Was Rejected or Corrected
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Demonstrates human-in-the-loop judgment overriding false positives, constraint
                violations, and over-nudging bias.
              </p>
            </div>
            {AI_REJECTION_CASES.map((rej) => (
              <div key={rej.id} className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-rose-800">{rej.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700">{rej.stage}</span>
                </div>
                <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Initial AI Output</p>
                    <p className="mt-1 text-slate-800">{rej.aiClaim}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-rose-800">Why Rejected</p>
                    <p className="mt-1 text-slate-700">{rej.whyRejected}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-teal-800">PM Correction Applied</p>
                    <p className="mt-1 font-medium text-slate-900">{rej.pmCorrection}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
