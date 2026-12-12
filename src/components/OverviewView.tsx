import React from 'react';
import { COHORT_BASELINE, THEME_CLUSTERS, VERBATIM_QUOTES } from '../data/discoveryCorpus';
import type { CityTier, HouseholdType, ServiceCategory } from '../types/discovery';

interface OverviewViewProps {
  selectedCategory: ServiceCategory;
  selectedCityTier: CityTier;
  selectedHousehold: HouseholdType;
  biasMode: 'calibrated' | 'raw';
  onBiasModeChange: (mode: 'calibrated' | 'raw') => void;
  onNavigate: (tab: 'overview' | 'scan' | 'questions' | 'opportunities' | 'evidence') => void;
  evidenceCount: number;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  selectedCategory,
  selectedCityTier,
  selectedHousehold,
  biasMode,
  onBiasModeChange,
  onNavigate,
  evidenceCount,
}) => {
  const filteredThemes = THEME_CLUSTERS.filter((t) => {
    if (selectedCategory !== 'All Categories' && !t.categoriesAffected.includes(selectedCategory)) {
      return false;
    }
    if (selectedHousehold !== 'All Households') {
      const hShort = selectedHousehold.split(' ')[0];
      if (
        !t.householdSkew.includes('All') &&
        !t.householdSkew.toLowerCase().includes(hShort.toLowerCase())
      ) {
        return false;
      }
    }
    return true;
  });

  const matchingQuotesCount = VERBATIM_QUOTES.filter((q) => {
    if (selectedCategory !== 'All Categories' && q.category !== selectedCategory) return false;
    if (selectedHousehold !== 'All Households' && q.household !== selectedHousehold) return false;
    if (selectedCityTier === 'Tier-2 Hubs' && !['Jaipur', 'Ahmedabad', 'Chennai'].includes(q.city)) {
      return false;
    }
    if (
      selectedCityTier === 'Tier-1 Metros' &&
      !['Bengaluru', 'Mumbai', 'Gurugram', 'Pune', 'Hyderabad', 'Delhi NCR', 'New Delhi'].includes(
        q.city,
      )
    ) {
      return false;
    }
    return true;
  }).length;

  const sortedThemes = [...filteredThemes].sort((a, b) =>
    biasMode === 'calibrated'
      ? b.biasAdjustedImpactPct - a.biasAdjustedImpactPct
      : b.rawPublicSharePct - a.rawPublicSharePct,
  );

  return (
    <div className="space-y-10">
      {/* Top Hero Header & Primary Anchor */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-medium tracking-wide text-teal-800">
            Consumer Growth Discovery · 90-Day Repeat Cohort
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
            Why satisfied anchor customers silently drop off before a second booking
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Synthesizing {COHORT_BASELINE.corpusSize.toLocaleString()} public customer records
            across Reddit, app stores, complaint boards, YouTube, and UC investor disclosures—calibrated
            for 1-star negativity skew and silent non-returner survivorship bias.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('scan')}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Run Live AI Scan
          </button>
          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Compare Opportunities
          </button>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Repeat NTV Contribution</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {COHORT_BASELINE.repeatNtvSharePct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Of Urban Company net transaction value (public filing anchor)
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Silent Non-Returners</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
            {COHORT_BASELINE.biasCalibrationSummary.estimatedSilentChurnPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Estimated anchor non-repeaters leaving zero public reviews
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Raw Forum Complaint Skew</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-rose-700 tabular-nums">
            {COHORT_BASELINE.biasCalibrationSummary.rawComplaintSharePct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Negative posts in raw sample vs. actual service defect rate
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Audited Evidence Entries</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-teal-800 tabular-nums">
            {evidenceCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {matchingQuotesCount} verbatim quotes match current filter
          </p>
        </div>
      </section>

      {/* Bias Calibration Matrix: Raw Sentiment vs Bias-Calibrated Impact */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Bias-Calibrated Theme Decomposition
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Toggle between raw public complaint volume and bias-adjusted 90-day repeat variance.
            </p>
          </div>
          <div
            className="inline-flex items-center rounded-lg bg-slate-100 p-1 shrink-0 self-start"
            role="group"
            aria-label="Bias calibration view mode"
          >
            <button
              type="button"
              onClick={() => onBiasModeChange('calibrated')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                biasMode === 'calibrated'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bias-Calibrated Impact
            </button>
            <button
              type="button"
              onClick={() => onBiasModeChange('raw')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                biasMode === 'raw'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Raw Public Volume
            </button>
          </div>
        </div>

        <div className="mt-5 divide-y divide-slate-100">
          {sortedThemes.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No theme clusters match the selected category and household combination. Broaden your
              left-rail filter to inspect all 6 themes.
            </div>
          ) : (
            sortedThemes.map((theme) => {
              const activeVal =
                biasMode === 'calibrated' ? theme.biasAdjustedImpactPct : theme.rawPublicSharePct;
              const secondaryVal =
                biasMode === 'calibrated' ? theme.rawPublicSharePct : theme.biasAdjustedImpactPct;
              const isSilent = theme.repeatLiftDirection === 'Causes Silent Churn';
              const isDriver = theme.repeatLiftDirection === 'Drives Repeat';

              return (
                <div key={theme.id} className="py-4 first:pt-2 last:pb-0">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="max-w-2xl space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="font-mono text-slate-700">{theme.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{theme.stage}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isDriver
                              ? 'font-medium text-teal-800'
                              : isSilent
                                ? 'font-medium text-amber-800'
                                : 'font-medium text-rose-800'
                          }
                        >
                          {theme.repeatLiftDirection}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900">{theme.title}</h3>
                      <p className="text-sm leading-relaxed text-slate-600">{theme.description}</p>
                      <p className="text-xs text-slate-500">
                        Outside-app behavior: <span className="text-slate-700">{theme.outsideAppBehavior}</span>
                      </p>
                    </div>

                    <div className="w-full shrink-0 lg:w-64">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-slate-500">
                          {biasMode === 'calibrated' ? 'Calibrated 90d Impact' : 'Raw Public Mentions'}
                        </span>
                        <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {activeVal}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-sm bg-slate-100">
                        <div
                          className={`h-full transition-all duration-200 ${
                            isDriver
                              ? 'bg-teal-700'
                              : isSilent
                                ? 'bg-amber-600'
                                : 'bg-rose-600'
                          }`}
                          style={{ width: `${Math.min(100, activeVal * 2.2)}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                        <span>
                          {biasMode === 'calibrated' ? 'Raw sample share:' : 'Calibrated impact:'}{' '}
                          {secondaryVal}%
                        </span>
                        <span>{theme.citySkew}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Two-Column Methodological Rigor: How Both Biases Are Handled + Post-Anchor Curve */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            How the Engine Controls for Selection & Silent-Churn Biases
          </h2>
          <div className="mt-4 space-y-5 divide-y divide-slate-100">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-rose-800">
                Bias 1 · Negativity & Extremity Selection Skew
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                Public forums (Trustpilot, complaint boards) skew 79% negative around rare 1-star
                spare-parts disputes or redo rejections. Our pipeline isolates and down-weights
                1-star defect noise (from 38% raw share to 10% calibrated impact) by anchoring on
                UC’s 84% repeat NTV benchmark and mining 3–4 star verified app reviews where the job
                succeeded cleanly.
              </p>
            </div>
            <div className="pt-4 space-y-1.5">
              <p className="text-xs font-medium text-amber-800">
                Bias 2 · Silent-Churn & Survivorship Trace Modeling
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                Roughly 71% of one-and-done customers leave zero app reviews—their AC or deep clean
                went fine, then they drifted away. We detect their indirect behavioral footprints in
                Reddit city subreddits (asking apartment WhatsApp groups for local plumbers),
                YouTube comment threads (asking how often chimneys/sofas need cleaning), and
                category-unawareness confessions.
              </p>
            </div>
          </div>
        </div>

        {/* 0-90 Day Post-Anchor Trajectory SVG */}
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Post-Anchor 90-Day Behavioral Fork
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Observed retention divergence between multi-category adopters vs. silent single-job
                completers
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">Day 0 → Day 90</span>
          </div>

          <div className="mt-4">
            <svg
              viewBox="0 0 460 195"
              className="w-full h-auto"
              role="img"
              aria-label="90-day post-anchor behavioral divergence chart"
            >
              {/* Grid lines */}
              <line x1="42" y1="20" x2="440" y2="20" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="42" y1="65" x2="440" y2="65" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="42" y1="110" x2="440" y2="110" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="42" y1="155" x2="440" y2="155" stroke="#CBD5E1" strokeWidth="1" />

              {/* Y-axis labels */}
              <text x="6" y="24" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                100%
              </text>
              <text x="12" y="69" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                65%
              </text>
              <text x="12" y="114" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                30%
              </text>
              <text x="18" y="159" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                0%
              </text>

              {/* X-axis markers */}
              <text x="42" y="175" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                Day 0
              </text>
              <text x="148" y="175" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                Day 14
              </text>
              <text x="262" y="175" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                Day 45
              </text>
              <text x="398" y="175" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                Day 90
              </text>

              {/* Returner curve (Multi-category mental model + asset trigger) */}
              <path
                d="M 48 32 C 110 42, 165 50, 220 56 C 290 64, 360 68, 434 70"
                fill="none"
                stroke="#0F766E"
                strokeWidth="2.5"
              />
              {/* Silent Non-Returner curve (Post-OTP amnesia + WhatsApp leak) */}
              <path
                d="M 48 32 C 95 78, 150 112, 220 128 C 295 142, 365 147, 434 150"
                fill="none"
                stroke="#D97706"
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />

              {/* Key annotation */}
              <circle cx="165" cy="50" r="3.5" fill="#0F766E" />
              <text x="172" y="42" fill="#0F766E" fontSize="10" fontWeight="600">
                2nd-category bridge window (Days 14–45)
              </text>

              <circle cx="155" cy="112" r="3.5" fill="#B45309" />
              <text x="165" y="106" fill="#B45309" fontSize="10" fontWeight="600">
                Silent amnesia & local WhatsApp shift
              </text>
            </svg>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 bg-teal-700" />
              Multi-Category Returner Cohort (app recall intact)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-600" />
              Silent Non-Returner Cohort (off-platform drift)
            </span>
          </div>
        </div>
      </section>

      {/* Source Corpus Audit Table */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Permitted Public Source Corpus Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            All sources gathered from publicly accessible discussions and company filings without
            scraping logged-in app views.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="px-6 py-3">Source Channel</th>
                <th className="px-6 py-3 text-right">Records Coded</th>
                <th className="px-6 py-3 text-right">Raw Negativity %</th>
                <th className="px-6 py-3">Primary Discovery Signal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COHORT_BASELINE.sourceBreakdown.map((row) => (
                <tr key={row.channel} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3 font-medium text-slate-900">{row.channel}</td>
                  <td className="px-6 py-3 text-right font-mono text-slate-700 tabular-nums">
                    {row.count.toLocaleString()}
                  </td>
                  <td className="px-6 py-3 text-right font-mono text-slate-700 tabular-nums">
                    {row.rawNegativityPct}%
                  </td>
                  <td className="px-6 py-3 text-slate-600">
                    {row.channel.includes('Play Store') &&
                      '3–4 star satisfied completions missing post-job history & triage'}
                    {row.channel.includes('Reddit') &&
                      'Outside-app WhatsApp/MyGate habits & single-category mental silos'}
                    {row.channel.includes('Trustpilot') &&
                      'Extremity selection bias benchmark & spare-parts distrust cases'}
                    {row.channel.includes('YouTube') &&
                      'Unmet frequency/maintenance questions & festival cleaning cues'}
                    {row.channel.includes('Shareholder') &&
                      '84% repeat NTV baseline & core category vs. InstaHelp scope'}
                    {row.channel.includes('Neighbourhood') &&
                      'Peer trust dynamics inside gated Indian apartments'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
