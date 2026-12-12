import React, { useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import {
  METRIC_DECOMPOSITION,
  PRIMARY_INTERVIEWS,
  PROBLEM_EVOLUTION,
  SUPPORTING_ARTEFACT_PATHS,
  SURVEY_SUMMARY,
} from '../data/primaryResearchAndStrategy';

type ResearchSubTab = 'metric' | 'primary' | 'problem';

export const MetricAndResearchView: React.FC = () => {
  const [subTab, setSubTab] = useState<ResearchSubTab>('metric');
  const [interviewFilter, setInterviewFilter] = useState<'All' | 'Repeater' | 'Non-Repeater'>('All');

  const filteredInterviews = PRIMARY_INTERVIEWS.filter((r) =>
    interviewFilter === 'All' ? true : r.segmentStatus === interviewFilter,
  );

  return (
    <div className="space-y-8">
      {/* Header + Sub-navigation */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-teal-800">
            Parts 2, 3 & 4 · Metric Decomposition, Primary Research & Problem Definition
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            From 90-Day Business Metric to Validated Root Cause
          </h1>
          <p className="text-sm text-slate-600">
            Decomposes controllable customer-side drivers, synthesizes the n=11 survey and R1–R6
            user interviews, and documents how primary research refined our AI discovery findings.
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 shrink-0 self-start">
          <button
            type="button"
            onClick={() => setSubTab('metric')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'metric'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Metric Breakdown
          </button>
          <button
            type="button"
            onClick={() => setSubTab('primary')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'primary'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Survey & Interviews
          </button>
          <button
            type="button"
            onClick={() => setSubTab('problem')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'problem'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Problem Definition
          </button>
        </div>
      </section>

      {subTab === 'metric' && (
        <div className="space-y-6">
          {/* Metric Equation Banner */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
            <p className="text-xs font-medium text-slate-500">Customer-Side Metric Equation</p>
            <p className="font-mono text-sm leading-relaxed text-slate-900">
              90-Day Core Repeat Rate = P(Subsequent Need Recognized ≤90d) × P(Routes to UC vs.
              DIY/Local) × P(Triage & Scope Confidence) × P(Baseline Execution Trust)
            </p>
            <p className="text-xs text-slate-600">
              Anchor Cohort: First completed Month M core-category booking (InstaHelp, redos,
              warranty claims, and refunds excluded). Only the first three terms are controllable
              strictly from the customer’s side without pricing, discount, membership, or pro
              changes.
            </p>
          </div>

          {/* Decomposition Table */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Metric Branch Controllability & Customer-Observable Proxies
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {METRIC_DECOMPOSITION.map((node) => (
                <div key={node.id} className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-800">{node.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{node.formulaRole}</span>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        node.customerSideControllable.startsWith('High')
                          ? 'text-teal-800'
                          : 'text-slate-500'
                      }`}
                    >
                      {node.customerSideControllable}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{node.branchName}</h3>
                  <div className="grid grid-cols-1 gap-4 pt-1 text-xs sm:grid-cols-3">
                    <div>
                      <p className="font-medium text-slate-500">Customer / Public Proxy</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">{node.measurementProxy}</p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-500">Category & Household Variance</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">{node.segmentVariance}</p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-500">Mapped Opportunities</p>
                      <p className="mt-1 font-medium text-teal-800">{node.opportunityLink}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'primary' && (
        <div className="space-y-8">
          {/* Supporting Artefacts Links */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-slate-900">
                Primary Research Source Documents
              </h2>
              <p className="text-xs text-slate-600">
                Anonymized Google Forms Survey (n=11) and 6 qualitative interviews (R1–R6) within
                the last 6 months, covering repeaters and non-repeaters across multiple categories.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={SUPPORTING_ARTEFACT_PATHS.surveyPdfPath}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" />
                Survey PDF (n=11)
              </a>
              <a
                href={SUPPORTING_ARTEFACT_PATHS.surveySourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Google Forms Analytics
              </a>
              <a
                href={SUPPORTING_ARTEFACT_PATHS.interviewsPdfPath}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" />
                Interviews PDF (R1–R6)
              </a>
            </div>
          </div>

          {/* Survey Summary Grid */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Survey Quantitative Snapshot (n=11 Respondents)
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {SURVEY_SUMMARY.map((sq) => (
                <div
                  key={sq.id}
                  className="rounded-lg border border-slate-200 bg-white p-5 space-y-3"
                >
                  <p className="text-sm font-semibold text-slate-900">{sq.question}</p>
                  <div className="space-y-2">
                    {sq.topFindings.map((f) => (
                      <div key={f.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-700">{f.label}</span>
                          <span className="font-mono font-medium text-slate-900 tabular-nums">
                            {f.pct}% {f.count !== undefined ? `(${f.count})` : ''}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-sm bg-slate-100">
                          <div
                            className="h-full bg-slate-800"
                            style={{ width: `${Math.min(100, f.pct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                    {sq.insightImplication}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* R1-R6 Interviews */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  User Interviews (R1–R6) · Repeaters vs. Non-Repeaters
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  No personal documents, booking screenshots, addresses, or phone numbers collected.
                </p>
              </div>
              <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 self-start">
                {(['All', 'Repeater', 'Non-Repeater'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setInterviewFilter(status)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      interviewFilter === status
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredInterviews.map((r) => (
                <div key={r.id} className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">{r.id}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          r.segmentStatus === 'Repeater' ? 'text-teal-800' : 'text-amber-800'
                        }`}
                      >
                        {r.segmentStatus}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {r.totalBookings} total bookings
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Anchor: {r.anchorCategory}</span>
                    </div>
                    <span className="text-xs font-medium text-slate-700">
                      Next: {r.nextNeedOrBooking}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="font-medium text-slate-500">Decision & Finding</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">{r.decisionAndFinding}</p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-500">Post-Job Expectation</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">{r.postJobExpectation}</p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-500">Other Needs & Workaround</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">
                        {r.otherNeedsAndWorkaround}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-500">Mindset & Separator</p>
                      <p className="mt-1 text-slate-800 font-medium leading-relaxed">
                        {r.mindsetAndSeparator}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {subTab === 'problem' && (
        <div className="space-y-6">
          {/* Evolution Delta: AI Discovery vs Primary Research */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              How Primary Research Refined & Challenged AI Discovery
            </h2>
            <p className="text-xs text-slate-500">
              Evolution Chain: Business Metric → Product Outcomes → AI Discovery → Primary Research
              → Problem Definition
            </p>
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {PROBLEM_EVOLUTION.discoveryVsPrimaryDelta.map((d) => (
                <div key={d.dimension} className="grid grid-cols-1 gap-4 py-4 md:grid-cols-3">
                  <div className="text-sm font-semibold text-slate-900">{d.dimension}</div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Initial AI Discovery Surface</p>
                    <p className="mt-1 text-sm text-slate-600">{d.aiDiscoveryHypothesis}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-teal-800">
                      Validated / Challenged by Survey & R1–R6
                    </p>
                    <p className="mt-1 text-sm text-slate-800">{d.primaryResearchReality}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Structured Problem Definition */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">Target User Segment</p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {PROBLEM_EVOLUTION.targetSegment}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-500">Customer Journey Scenario</p>
                <p className="mt-1 text-sm text-slate-700">{PROBLEM_EVOLUTION.journeyScenario}</p>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-500">Target Product Outcome</p>
                <p className="mt-1 text-sm text-slate-700">{PROBLEM_EVOLUTION.productOutcome}</p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-amber-800">
                  Root Cause (When Nothing Went Wrong)
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-800">
                  {PROBLEM_EVOLUTION.rootCause}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-500">Existing User Workarounds</p>
                <ul className="mt-1.5 list-disc pl-4 space-y-1 text-sm text-slate-700">
                  {PROBLEM_EVOLUTION.existingWorkarounds.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="text-xs font-semibold text-teal-800">Why Solving This Creates User Value</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {PROBLEM_EVOLUTION.userValue}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="text-xs font-semibold text-slate-900">
                Why Solving This Makes Business Sense for UC
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {PROBLEM_EVOLUTION.businessRationale}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
