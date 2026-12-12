import React, { useState } from 'react';
import { Check, Loader2, ShieldAlert, ShieldCheck, ExternalLink, AlertCircle } from 'lucide-react';
import { OPPORTUNITY_AREAS, THEME_CLUSTERS } from '../data/discoveryCorpus';
import type { EvidenceLogEntry, HypothesisValidationResponse } from '../types/discovery';

interface OpportunitiesViewProps {
  onAddEvidenceEntries: (entries: EvidenceLogEntry[]) => void;
}

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({ onAddEvidenceEntries }) => {
  const [selectedOppId, setSelectedOppId] = useState<string>(OPPORTUNITY_AREAS[0].id);

  // Hypothesis Validator state
  const [hypothesis, setHypothesis] = useState('');
  const [targetCategory, setTargetCategory] = useState('All Core Categories');
  const [validating, setValidating] = useState(false);
  const [valError, setValError] = useState<string | null>(null);
  const [valResult, setValResult] = useState<HypothesisValidationResponse | null>(null);

  const activeOpp =
    OPPORTUNITY_AREAS.find((o) => o.id === selectedOppId) ?? OPPORTUNITY_AREAS[0];

  const supportingThemes = THEME_CLUSTERS.filter((t) =>
    activeOpp.supportingThemeIds.includes(t.id),
  );

  async function handleValidateHypothesis(e: React.FormEvent) {
    e.preventDefault();
    if (!hypothesis.trim()) return;
    setValidating(true);
    setValError(null);

    try {
      const res = await fetch('/api/discovery/validate-hypothesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hypothesis, targetCategory }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Hypothesis audit failed.');
      }
      const typed = data as HypothesisValidationResponse;
      setValResult(typed);
      if (typed.newEvidenceEntries?.length) {
        onAddEvidenceEntries(typed.newEvidenceEntries);
      }
    } catch (err) {
      setValError(err instanceof Error ? err.message : 'Unable to audit hypothesis.');
    } finally {
      setValidating(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-teal-800">
          Quantified Opportunity Sizing · Strict Customer-Side Constraints
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          Opportunity Areas Ranked by Bias-Adjusted 90-Day Lift
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          Every opportunity below operates strictly on the customer’s side—with zero discounts,
          coupons, memberships, pricing modifications, or changes to service professional payouts or
          management.
        </p>
      </section>

      {/* Comparison Matrix Table */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Cross-Opportunity Comparison Matrix
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Select any row to inspect supporting evidence, customer mechanism, disconfirming risks,
            and constraint verification.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="px-6 py-3">Opportunity Area</th>
                <th className="px-4 py-3 text-right">Evidence Vol.</th>
                <th className="px-4 py-3 text-right">Sources</th>
                <th className="px-4 py-3 text-right">Anchor Reach</th>
                <th className="px-4 py-3 text-right">Est. 90d Lift</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-6 py-3">Constraint Check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {OPPORTUNITY_AREAS.map((opp) => {
                const isSelected = opp.id === selectedOppId;
                const allCompliant =
                  opp.constraintsAudit.noDiscountsOrCoupons &&
                  opp.constraintsAudit.noMemberships &&
                  opp.constraintsAudit.noPricingChanges &&
                  opp.constraintsAudit.noPartnerPayOrMgmtChanges;
                return (
                  <tr
                    key={opp.id}
                    onClick={() => setSelectedOppId(opp.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-slate-100/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-xs text-slate-500">{opp.id}</span>
                        <span className="font-medium text-slate-900">{opp.title}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{opp.categoryFocus}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-800 tabular-nums">
                      {opp.evidenceVolumeCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-700 tabular-nums">
                      {opp.crossSourceTriangulation}/6
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-700 tabular-nums">
                      {opp.cohortReachPct}%
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-teal-800 tabular-nums whitespace-nowrap">
                      {opp.estimated90DayLiftPP}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                      {opp.biasAdjustedConfidence}
                    </td>
                    <td className="px-6 py-3.5 text-xs font-medium text-teal-800 whitespace-nowrap">
                      {allCompliant ? '4/4 Compliant' : 'Violation'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Opportunity Inspector */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-xs text-slate-500">
              {activeOpp.id} · Effort: {activeOpp.implementationComplexity} · Target:{' '}
              {activeOpp.targetSegment}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">{activeOpp.title}</h2>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-slate-500">Modeled 90-Day Repeat Lift</p>
            <p className="font-mono text-lg font-semibold text-teal-800 tabular-nums">
              {activeOpp.estimated90DayLiftPP}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Underlying User Problem</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {activeOpp.problemAddressed}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500">
                Customer-Side Product Mechanism
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-800">
                {activeOpp.customerSideMechanism}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-amber-800">
                Disconfirming Risk & Mitigation Check
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {activeOpp.disconfirmingRisk}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-700">
                PM Constraint Compliance Verification
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                  <span>Zero discounts, coupons, or cashback credits</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                  <span>Zero paid or free memberships / subscriptions</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                  <span>Zero base pricing, SKU fee, or surge adjustments</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                  <span>Zero changes to partner earnings, payouts, or pro management</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500">
                Supporting Bias-Calibrated Themes
              </h3>
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {supportingThemes.map((t) => (
                  <div key={t.id} className="px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800">{t.title}</span>
                    <span className="font-mono text-slate-500 tabular-nums shrink-0">
                      {t.biasAdjustedImpactPct}% impact
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Gemini Hypothesis & Constraint Validator */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Test & Audit Any Candidate Hypothesis with Gemini
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Stress-test a new customer-side intervention against hard constraints, silent-churn fit,
            and live public web evidence.
          </p>
        </div>

        <form onSubmit={handleValidateHypothesis} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              type="text"
              value={hypothesis}
              onChange={(e) => setHypothesis(e.target.value)}
              placeholder="e.g., Post-job appliance health timeline shared with spouse on WhatsApp..."
              className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
            <select
              value={targetCategory}
              onChange={(e) => setTargetCategory(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              <option value="All Core Categories">All Core Categories</option>
              <option value="AC Service & Repair">AC Service & Repair</option>
              <option value="Deep Home Cleaning">Deep Home Cleaning</option>
              <option value="Plumbing & Electrical">Plumbing & Electrical</option>
              <option value="Salon & Grooming">Salon & Grooming</option>
              <option value="Appliance Repair">Appliance Repair</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setHypothesis(
                    'Send a digital Appliance & Home Care Log after every completed job with part-age notes and a 1-tap share link for flatmates or spouse.',
                  )
                }
                className="text-xs text-teal-800 hover:underline cursor-pointer"
              >
                Try compliant idea
              </button>
              <span className="text-slate-300" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={() =>
                  setHypothesis(
                    'Give every AC customer a ₹200 coupon valid for 60 days on Plumbing or Salon and pay pros a ₹50 cross-sell bonus.',
                  )
                }
                className="text-xs text-rose-700 hover:underline cursor-pointer"
              >
                Test constraint-violating idea
              </button>
            </div>
            <button
              type="submit"
              disabled={validating || !hypothesis.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {validating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Auditing Hypothesis...
                </>
              ) : (
                'Audit Against Constraints & Evidence'
              )}
            </button>
          </div>
        </form>

        {valError && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
            <span>{valError}</span>
          </div>
        )}

        {valResult && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                {valResult.constraintPass ? (
                  <ShieldCheck className="h-4 w-4 text-teal-700" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-rose-700" />
                )}
                <span
                  className={`text-sm font-semibold ${
                    valResult.constraintPass ? 'text-teal-800' : 'text-rose-800'
                  }`}
                >
                  {valResult.constraintPass
                    ? 'Passed All Customer-Side Constraints'
                    : 'Constraint Violation Detected'}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-700">
                Silent-Churn Fit: {valResult.silentChurnFitScore}
              </span>
            </div>

            {valResult.violatedConstraints.length > 0 && (
              <div className="text-xs text-rose-800 space-y-1">
                <p className="font-semibold">Violations Flagged:</p>
                <ul className="list-disc pl-5">
                  {valResult.violatedConstraints.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-sm text-slate-700">{valResult.triangulationSummary}</p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <p className="font-semibold text-teal-800 mb-1">Supporting Behavioral Signals</p>
                <ul className="list-disc pl-4 space-y-1 text-slate-600">
                  {valResult.supportingEvidence.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-amber-800 mb-1">Disconfirming Risks</p>
                <ul className="list-disc pl-4 space-y-1 text-slate-600">
                  {valResult.disconfirmingRisks.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-3 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">Recommended Validation Test: </span>
              {valResult.recommendedValidationExperiment}
            </div>

            {valResult.groundingSources.length > 0 && (
              <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-2">
                {valResult.groundingSources.slice(0, 4).map((s) => (
                  <a
                    key={s.uri}
                    href={s.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-teal-800 hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span className="max-w-[220px] truncate">{s.title}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
