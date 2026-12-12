import React, { useEffect, useState } from 'react';
import { COHORT_BASELINE, INITIAL_EVIDENCE_LOG } from './data/discoveryCorpus';
import { AI_REJECTION_CASES, GOLDEN_SET_ITEMS } from './data/primaryResearchAndStrategy';
import { OverviewView } from './components/OverviewView';
import { LiveScanView } from './components/LiveScanView';
import { QuestionsView } from './components/QuestionsView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { MetricAndResearchView } from './components/MetricAndResearchView';
import { MvpCompanionView } from './components/MvpCompanionView';
import { EvidenceLogView } from './components/EvidenceLogView';
import type {
  CityTier,
  EvidenceLogEntry,
  HouseholdType,
  ServiceCategory,
} from './types/discovery';

type ActiveTab = 'overview' | 'scan' | 'research' | 'mvp' | 'evidence';
type OverviewSubTab = 'synthesis' | 'questions' | 'opportunities';

const STORAGE_KEY = 'uc_discovery_live_evidence_v1';

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    if (view === 'mvp') return 'mvp';
    if (view === 'evidence') return 'evidence';
    if (view === 'research') return 'research';
    if (view === 'scan') return 'scan';
    return 'overview';
  });
  const [overviewSubTab, setOverviewSubTab] = useState<OverviewSubTab>('synthesis');

  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('All Categories');
  const [selectedCityTier, setSelectedCityTier] = useState<CityTier>('All Cities');
  const [selectedHousehold, setSelectedHousehold] = useState<HouseholdType>('All Households');
  const [biasMode, setBiasMode] = useState<'calibrated' | 'raw'>('calibrated');

  const [liveEntries, setLiveEntries] = useState<EvidenceLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as EvidenceLogEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(liveEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [liveEntries]);

  const allEvidenceEntries = [...liveEntries, ...INITIAL_EVIDENCE_LOG];

  function handleAddEvidenceEntries(newEntries: EvidenceLogEntry[]) {
    setLiveEntries((prev) => [...newEntries, ...prev]);
  }

  function handleResetLog() {
    setLiveEntries([]);
  }

  function handleOverviewNavigate(
    target: 'overview' | 'scan' | 'questions' | 'opportunities' | 'evidence',
  ) {
    if (target === 'questions') {
      setActiveTab('overview');
      setOverviewSubTab('questions');
    } else if (target === 'opportunities') {
      setActiveTab('overview');
      setOverviewSubTab('opportunities');
    } else if (target === 'overview') {
      setActiveTab('overview');
      setOverviewSubTab('synthesis');
    } else {
      setActiveTab(target);
    }
  }

  function handleExportCsv() {
    const headers = [
      'ID',
      'Timestamp',
      'Workflow Step',
      'Source Channel',
      'Query/Prompt',
      'Raw Excerpt',
      'Theme Assigned',
      'Bias Adjustment',
      'Validation Status',
      'Confidence Note',
      'Source URL',
    ];
    const escape = (v: string | undefined) => `"${(v ?? '').replace(/"/g, '""')}"`;
    const rows = allEvidenceEntries.map((e) =>
      [
        e.id,
        e.timestamp,
        e.workflowStep,
        e.sourceChannel,
        e.queryOrPrompt,
        e.rawExcerpt,
        e.themeAssigned,
        e.biasAdjustmentApplied,
        e.validationStatus,
        e.confidenceNote,
        e.sourceUrl || e.sourceTitle,
      ]
        .map(escape)
        .join(','),
    );
    downloadFile(
      'uc-90day-repeat-ai-evidence-log.csv',
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8;',
    );
  }

  function handleExportMarkdown() {
    const agreedCount = GOLDEN_SET_ITEMS.filter((g) => g.agreed).length;
    const md = [
      '# Urban Company 90-Day Repeat Discovery — AI Evidence Log',
      '',
      '## 1. Sources & Volume Analyzed',
      `- Anchor Definition: ${COHORT_BASELINE.anchorDefinition}`,
      `- Repeat Goal: ${COHORT_BASELINE.repeatGoal}`,
      `- Public Corpus Volume: ${COHORT_BASELINE.corpusSize.toLocaleString()} public records across 6 channels + 11 survey responses + 6 user interviews (R1–R6)`,
      ...COHORT_BASELINE.sourceBreakdown.map(
        (s) => `  - ${s.channel}: ${s.count} records (${s.rawNegativityPct}% raw negative)`,
      ),
      `- Total Audited Log Entries: ${allEvidenceEntries.length}`,
      '',
      '## 2. 20-Item Hand-Labeled Golden Set Audit',
      `- Agreement Rate: ${agreedCount}/${GOLDEN_SET_ITEMS.length} (${Math.round((agreedCount / GOLDEN_SET_ITEMS.length) * 100)}%)`,
      '',
      '| ID | Source | Human Label | AI Label | Match | Note |',
      '| --- | --- | --- | --- | --- | --- |',
      ...GOLDEN_SET_ITEMS.map(
        (g) =>
          `| ${g.id} | ${g.source} | ${g.humanLabel} | ${g.aiLabel} | ${g.agreed ? 'Agreed' : 'Failed'} | ${g.failureOrCorrectionNote} |`,
      ),
      '',
      '## 3. Places Where AI Output Was Rejected or Corrected',
      ...AI_REJECTION_CASES.map(
        (r) =>
          `### ${r.id} · ${r.stage}\n- **Initial AI Output:** ${r.aiClaim}\n- **Why Rejected:** ${r.whyRejected}\n- **PM Correction:** ${r.pmCorrection}\n`,
      ),
      '## 4. Detailed Evidence Provenance Trail',
      ...allEvidenceEntries.map(
        (e) =>
          `### ${e.id} · ${e.workflowStep} (${e.sourceChannel})\n- **Timestamp:** ${e.timestamp}\n- **Query/Prompt:** ${e.queryOrPrompt}\n- **Excerpt:** "${e.rawExcerpt}"\n- **Theme:** ${e.themeAssigned}\n- **Bias Calibration:** ${e.biasAdjustmentApplied}\n- **Validation:** ${e.validationStatus} — ${e.confidenceNote}\n- **Source:** ${e.sourceUrl ? `[${e.sourceTitle}](${e.sourceUrl})` : e.sourceTitle}\n`,
      ),
    ].join('\n');
    downloadFile('uc-90day-repeat-ai-evidence-log.md', md, 'text/markdown;charset=utf-8;');
  }

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'scan', label: 'Live Scan' },
    { id: 'research', label: 'Research' },
    { id: 'mvp', label: 'HomeCare MVP' },
    { id: 'evidence', label: 'Evidence Log' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('overview');
              setOverviewSubTab('synthesis');
            }}
            className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            UC Repeat Discovery
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Primary">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Export Evidence Log
            </button>
          </div>
        </div>

        {/* Mobile navigation strip */}
        <nav
          className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2 text-xs font-medium"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 ${
                  active ? 'text-slate-900 font-semibold underline underline-offset-4' : 'text-slate-500'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace Layout: Sidebar Filter Rail + Content Viewport */}
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <aside className="w-full shrink-0 lg:w-64 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-5">
            <div>
              <h2 className="text-xs font-semibold text-slate-900">Cohort Scope</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                First completed Month M booking in core categories. Excludes InstaHelp, redos,
                warranty claims, and refunds. Goal: any core repeat within{' '}
                <span className="font-mono font-medium text-slate-900">90 days</span>.
              </p>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <div>
                <label
                  htmlFor="rail-category"
                  className="block text-xs font-medium text-slate-600"
                >
                  Service Category
                </label>
                <select
                  id="rail-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as ServiceCategory)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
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
                <label htmlFor="rail-city" className="block text-xs font-medium text-slate-600">
                  City Tier
                </label>
                <select
                  id="rail-city"
                  value={selectedCityTier}
                  onChange={(e) => setSelectedCityTier(e.target.value as CityTier)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  <option value="All Cities">All Cities</option>
                  <option value="Tier-1 Metros">Tier-1 Metros</option>
                  <option value="Tier-2 Hubs">Tier-2 Hubs</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="rail-household"
                  className="block text-xs font-medium text-slate-600"
                >
                  Household Type
                </label>
                <select
                  id="rail-household"
                  value={selectedHousehold}
                  onChange={(e) => setSelectedHousehold(e.target.value as HouseholdType)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  <option value="All Households">All Households</option>
                  <option value="Nuclear Working Couple">Nuclear Working Couple</option>
                  <option value="Young Bachelor / Shared Flat">Young Bachelor / Shared Flat</option>
                  <option value="Multi-Gen Family Home">Multi-Gen Family Home</option>
                </select>
              </div>

              {(selectedCategory !== 'All Categories' ||
                selectedCityTier !== 'All Cities' ||
                selectedHousehold !== 'All Households') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All Categories');
                    setSelectedCityTier('All Cities');
                    setSelectedHousehold('All Households');
                  }}
                  className="text-xs font-medium text-teal-800 hover:underline cursor-pointer"
                >
                  Reset segment filters
                </button>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-900">Solution Guardrails</h3>
              <ul className="space-y-1 text-xs text-slate-600">
                <li>No discounts, coupons, or credits</li>
                <li>No memberships or subscriptions</li>
                <li>No pricing or fee changes</li>
                <li>No pro pay or mgmt changes</li>
              </ul>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="inline-flex items-center rounded-lg bg-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setOverviewSubTab('synthesis')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    overviewSubTab === 'synthesis'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bias & Synthesis
                </button>
                <button
                  type="button"
                  onClick={() => setOverviewSubTab('questions')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    overviewSubTab === 'questions'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  8-Question Matrix
                </button>
                <button
                  type="button"
                  onClick={() => setOverviewSubTab('opportunities')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    overviewSubTab === 'opportunities'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Opportunity Matrix
                </button>
              </div>

              {overviewSubTab === 'synthesis' && (
                <OverviewView
                  selectedCategory={selectedCategory}
                  selectedCityTier={selectedCityTier}
                  selectedHousehold={selectedHousehold}
                  biasMode={biasMode}
                  onBiasModeChange={setBiasMode}
                  onNavigate={handleOverviewNavigate}
                  evidenceCount={allEvidenceEntries.length}
                />
              )}
              {overviewSubTab === 'questions' && (
                <QuestionsView
                  selectedCategory={selectedCategory}
                  selectedCityTier={selectedCityTier}
                  selectedHousehold={selectedHousehold}
                />
              )}
              {overviewSubTab === 'opportunities' && (
                <OpportunitiesView onAddEvidenceEntries={handleAddEvidenceEntries} />
              )}
            </>
          )}

          {activeTab === 'scan' && (
            <LiveScanView
              defaultCategory={selectedCategory}
              defaultCityTier={selectedCityTier}
              onAddEvidenceEntries={handleAddEvidenceEntries}
              onOpenEvidenceLog={() => setActiveTab('evidence')}
            />
          )}

          {activeTab === 'research' && <MetricAndResearchView />}

          {activeTab === 'mvp' && <MvpCompanionView />}

          {activeTab === 'evidence' && (
            <EvidenceLogView
              entries={allEvidenceEntries}
              onResetLog={handleResetLog}
              onExportCsv={handleExportCsv}
              onExportMarkdown={handleExportMarkdown}
            />
          )}
        </main>
      </div>
    </div>
  );
}
