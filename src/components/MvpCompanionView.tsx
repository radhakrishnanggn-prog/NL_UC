import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Loader2,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { MvpCarePlanResponse, MvpUserTestSession } from '../types/discovery';
import {
  INITIAL_MVP_USER_TESTS,
  RISKS_AND_MITIGATIONS,
  SUCCESS_METRICS_FRAMEWORK,
} from '../data/primaryResearchAndStrategy';

const MVP_PRESETS = [
  {
    label: 'AC Service + Slow Kitchen Drain (DIY Restraint Test)',
    completedService: 'AC Foam-Jet Service',
    cityAndDwelling: 'Gurugram · 2BHK Apartment',
    followUpIssue:
      'Kitchen sink drain is draining slightly slowly and ceiling fan blades have dust buildup.',
    homeContextNote: 'Working couple, usually handles small fixes on weekends if straightforward.',
  },
  {
    label: 'Salon at Home + Bathroom Hard-Water Scaling (Cross-Category Bridge)',
    completedService: 'Salon at Home (Haircut & Grooming)',
    cityAndDwelling: 'Bengaluru · 2BHK Rented Flat',
    followUpIssue:
      'Bathroom glass partition and tiles have stubborn white hard-water scaling, and geyser switch feels warm.',
    homeContextNote: 'Normally only opens UC for grooming, handles light dusting via domestic help.',
  },
  {
    label: 'Deep Kitchen Clean + Clean Finish (Post-Job Memory Record)',
    completedService: 'Deep Kitchen & Chimney Clean',
    cityAndDwelling: 'Mumbai · 3BHK Family Home',
    followUpIssue:
      'Everything looks spotless right now—want to track what needs attention over the next 90 days.',
    homeContextNote: 'Heavy daily cooking; wants a checklist to share with spouse.',
  },
];

const MVP_TESTS_STORAGE = 'uc_mvp_user_tests_v1';

export const MvpCompanionView: React.FC = () => {
  const [mvpSubTab, setMvpSubTab] = useState<'companion' | 'testing' | 'governance'>('companion');

  // Interactive MVP state
  const [completedService, setCompletedService] = useState(MVP_PRESETS[0].completedService);
  const [cityAndDwelling, setCityAndDwelling] = useState(MVP_PRESETS[0].cityAndDwelling);
  const [followUpIssue, setFollowUpIssue] = useState(MVP_PRESETS[0].followUpIssue);
  const [homeContextNote, setHomeContextNote] = useState(MVP_PRESETS[0].homeContextNote);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [carePlan, setCarePlan] = useState<MvpCarePlanResponse | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);

  // Part 6 User Test Log state (editable)
  const [testSessions, setTestSessions] = useState<MvpUserTestSession[]>(() => {
    try {
      const saved = localStorage.getItem(MVP_TESTS_STORAGE);
      return saved ? (JSON.parse(saved) as MvpUserTestSession[]) : INITIAL_MVP_USER_TESTS;
    } catch {
      return INITIAL_MVP_USER_TESTS;
    }
  });
  const [newParticipant, setNewParticipant] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newWorked, setNewWorked] = useState('');
  const [newFriction, setNewFriction] = useState('');
  const [newIteration, setNewIteration] = useState('');

  async function handleGenerateCarePlan(e: React.FormEvent) {
    e.preventDefault();
    if (!completedService.trim()) return;
    setLoading(true);
    setError(null);
    setCopiedSummary(false);

    try {
      const res = await fetch('/api/mvp/home-care-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completedService,
          cityAndDwelling,
          followUpIssue,
          homeContextNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate HomeCare plan.');
      }
      setCarePlan(data as MvpCarePlanResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach HomeCare AI.');
    } finally {
      setLoading(false);
    }
  }

  function handleCopyShareLink() {
    const shareUrl = `${window.location.origin}/?view=mvp`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedShareUrl(true);
    setTimeout(() => setCopiedShareUrl(false), 2000);
  }

  function handleCopyHouseholdSummary() {
    if (!carePlan) return;
    const text = [
      `HomeCare Record — ${carePlan.postJobAssetRecord.assetName}`,
      `Completed: ${carePlan.completedJobSummary}`,
      `Next check window: ${carePlan.postJobAssetRecord.nextRecommendedCheckWindow}`,
      '',
      `Symptom Triage (${carePlan.symptomTriage.recommendedPath}):`,
      carePlan.symptomTriage.honestReasoning,
      '',
      '90-Day Watchlist:',
      ...carePlan.ninetyDayWatchlist.map(
        (w) => `- ${w.dayWindow}: ${w.relevantTask} (Cue: ${w.triggerCue})`,
      ),
    ].join('\n');
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  }

  function handleAddTestSession(e: React.FormEvent) {
    e.preventDefault();
    if (!newParticipant.trim() || !newTask.trim()) return;
    const entry: MvpUserTestSession = {
      id: `UT-0${testSessions.length + 1}`,
      participantProfile: newParticipant.trim(),
      taskAttempted: newTask.trim(),
      toolTriggered: carePlan?.selectedTool || 'POST_JOB_MAINTENANCE_TIMELINE',
      whatWorked: newWorked.trim() || 'Completed core task cleanly.',
      frictionObserved: newFriction.trim() || 'None reported.',
      nextIterationChange: newIteration.trim() || 'Monitor in next release.',
    };
    const updated = [...testSessions, entry];
    setTestSessions(updated);
    try {
      localStorage.setItem(MVP_TESTS_STORAGE, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
    setNewParticipant('');
    setNewTask('');
    setNewWorked('');
    setNewFriction('');
    setNewIteration('');
  }

  return (
    <div className="space-y-8">
      {/* Header + Sub-tabs */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-teal-800">
            Parts 5, 6, 7 & 8 · Deployed AI-Native Customer MVP & Success Governance
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            HomeCare Companion — Post-Service Care Log & Honest Triage
          </h1>
          <p className="text-sm text-slate-600">
            Standalone customer-side AI experience. Never books services, never messages UC or pros,
            never scrapes accounts, and recommends DIY whenever a booking is unnecessary.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            {copiedShareUrl ? (
              <>
                <Check className="h-3.5 w-3.5 text-teal-700" />
                Copied MVP URL
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Direct MVP Link
              </>
            )}
          </button>

          <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMvpSubTab('companion')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mvpSubTab === 'companion'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Interactive MVP
            </button>
            <button
              type="button"
              onClick={() => setMvpSubTab('testing')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mvpSubTab === 'testing'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              User Tests ({testSessions.length})
            </button>
            <button
              type="button"
              onClick={() => setMvpSubTab('governance')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mvpSubTab === 'governance'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Metrics & Risks
            </button>
          </div>
        </div>
      </section>

      {mvpSubTab === 'companion' && (
        <div className="space-y-6">
          {/* Interactive Task Form */}
          <form
            onSubmit={handleGenerateCarePlan}
            className="rounded-lg border border-slate-200 bg-white p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Try a Real Post-Service Customer Task
                </h2>
                <p className="text-xs text-slate-500">
                  Enter what service you recently finished and any small home issue or question.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">Test scenarios:</span>
                {MVP_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setCompletedService(preset.completedService);
                      setCityAndDwelling(preset.cityAndDwelling);
                      setFollowUpIssue(preset.followUpIssue);
                      setHomeContextNote(preset.homeContextNote);
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                  >
                    {preset.label.split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="mvp-service"
                  className="block text-xs font-medium text-slate-700"
                >
                  Recently Completed Home Service
                </label>
                <input
                  id="mvp-service"
                  type="text"
                  value={completedService}
                  onChange={(e) => setCompletedService(e.target.value)}
                  placeholder="e.g., AC Foam-Jet Service, Deep Kitchen Clean, Salon at Home"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="mvp-city" className="block text-xs font-medium text-slate-700">
                  City & Dwelling Type
                </label>
                <input
                  id="mvp-city"
                  type="text"
                  value={cityAndDwelling}
                  onChange={(e) => setCityAndDwelling(e.target.value)}
                  placeholder="e.g., Bengaluru · 2BHK Apartment"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="mvp-issue" className="block text-xs font-medium text-slate-700">
                  Any New Home Symptom or Task You Noticed? (Optional)
                </label>
                <textarea
                  id="mvp-issue"
                  rows={3}
                  value={followUpIssue}
                  onChange={(e) => setFollowUpIssue(e.target.value)}
                  placeholder="e.g., Kitchen drain is slow, curtain rod tilted, or leave blank to just create a 90-day care record..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="mvp-context"
                  className="block text-xs font-medium text-slate-700"
                >
                  Household Preference / Context (Optional)
                </label>
                <textarea
                  id="mvp-context"
                  rows={3}
                  value={homeContextNote}
                  onChange={(e) => setHomeContextNote(e.target.value)}
                  placeholder="e.g., Working couple, prefer DIY for minor things, share checklist with partner..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">
                Read-only customer helper · No booking, account access, discounts, or scraping.
              </p>
              <button
                type="submit"
                disabled={loading || !completedService.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Building Care Plan...
                  </>
                ) : (
                  <>
                    <Wrench className="h-4 w-4" />
                    Generate Home Care Record & Triage
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <span>{error}</span>
            </div>
          )}

          {carePlan && (
            <div className="space-y-6">
              {/* Agent Tool-Selection & Anti-Over-Nudging Trace */}
              <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <ShieldCheck className="h-4 w-4 text-teal-700" />
                    <span className="font-semibold text-slate-900">
                      Agent Tool Selected:{' '}
                      <span className="font-mono text-teal-800">{carePlan.selectedTool}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyHouseholdSummary}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-teal-700" />
                        Copied for Household Share
                      </>
                    ) : (
                      <>
                        <ClipboardCheck className="h-3.5 w-3.5" />
                        Copy Household Summary
                      </>
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-medium text-slate-500">Tool-Routing Rationale</p>
                    <p className="mt-1 text-slate-700">{carePlan.toolSelectionRationale}</p>
                  </div>
                  <div>
                    <p className="font-medium text-teal-800">Anti-Over-Nudging Guardrail Check</p>
                    <p className="mt-1 text-slate-700">{carePlan.antiOverNudgeVerdict}</p>
                  </div>
                </div>
              </div>

              {/* Asset Record + Honest Symptom Triage */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <p className="text-xs font-medium text-slate-500">
                      Post-Job Digital Home Record
                    </p>
                    <h3 className="mt-0.5 text-lg font-semibold text-slate-900">
                      {carePlan.postJobAssetRecord.assetName}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-700">{carePlan.completedJobSummary}</p>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Standard Scope & Upkeep Baseline
                    </p>
                    <ul className="mt-1.5 list-disc pl-4 space-y-1 text-sm text-slate-700">
                      {carePlan.postJobAssetRecord.likelyWorkCompleted.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-slate-100 pt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    <div>
                      <p className="font-medium text-slate-500">Quick At-Home Check</p>
                      <p className="mt-0.5 text-slate-700">
                        {carePlan.postJobAssetRecord.checkAtHomeTip}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-500">Next Check Window</p>
                      <p className="mt-0.5 font-mono font-medium text-teal-800">
                        {carePlan.postJobAssetRecord.nextRecommendedCheckWindow}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <p className="text-xs font-medium text-slate-500">Honest Symptom Triage</p>
                    <h3
                      className={`mt-0.5 text-lg font-semibold ${
                        carePlan.symptomTriage.recommendedPath.includes('Do It Yourself')
                          ? 'text-teal-800'
                          : carePlan.symptomTriage.recommendedPath.includes('Monitor')
                            ? 'text-amber-800'
                            : 'text-slate-900'
                      }`}
                    >
                      {carePlan.symptomTriage.recommendedPath}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {carePlan.symptomTriage.honestReasoning}
                  </p>

                  {carePlan.symptomTriage.diyStepsIfApplicable.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-teal-800">
                        Safe Homeowner Steps (No Paid Booking Needed)
                      </p>
                      <ul className="mt-1.5 list-disc pl-4 space-y-1 text-sm text-slate-700">
                        {carePlan.symptomTriage.diyStepsIfApplicable.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-1.5">
                    <p className="font-semibold text-slate-900">
                      If You Choose a Specialist:{' '}
                      {carePlan.symptomTriage.ifSpecialistSelected.exactCoreCategory}
                    </p>
                    <p className="text-slate-600">
                      What to inspect first:{' '}
                      {carePlan.symptomTriage.ifSpecialistSelected.whatToInspectBeforeDeciding}
                    </p>
                  </div>
                </div>
              </div>

              {/* 90-Day Watchlist */}
              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      90-Day Seasonal & Household Watchlist
                    </h3>
                    <p className="text-xs text-slate-500">
                      Low-noise maintenance triggers—shared cleanly across household members.
                    </p>
                  </div>
                  <span className="text-xs text-slate-600">
                    {carePlan.adjacentHomeAwarenessNote}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {carePlan.ninetyDayWatchlist.map((w, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-1.5"
                    >
                      <p className="font-mono text-xs font-semibold text-teal-800">
                        {w.dayWindow}
                      </p>
                      <p className="text-sm font-semibold text-slate-900">{w.relevantTask}</p>
                      <p className="text-xs text-slate-600">Trigger cue: {w.triggerCue}</p>
                      <p className="text-xs text-slate-500 pt-1">{w.whyItMatters}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {mvpSubTab === 'testing' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Part 6 · Target-Segment MVP Task Testing Log
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Usability & real-task sessions with target segment users across DIY restraint,
                post-job record sharing, and cross-category triage.
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {testSessions.map((session) => (
                <div key={session.id} className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-slate-900">{session.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-800">
                        {session.participantProfile}
                      </span>
                    </div>
                    <span className="font-mono text-teal-800">{session.toolTriggered}</span>
                  </div>
                  <p className="text-sm text-slate-700">
                    <span className="font-medium text-slate-900">Task attempted: </span>
                    {session.taskAttempted}
                  </p>
                  <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
                    <div>
                      <p className="font-medium text-teal-800">What Worked</p>
                      <p className="mt-1 text-slate-600">{session.whatWorked}</p>
                    </div>
                    <div>
                      <p className="font-medium text-amber-800">Friction Observed</p>
                      <p className="mt-1 text-slate-600">{session.frictionObserved}</p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-700">Next Iteration Change</p>
                      <p className="mt-1 text-slate-800">{session.nextIterationChange}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Log Additional User Test Session */}
          <form
            onSubmit={handleAddTestSession}
            className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Log Additional MVP User Test Session
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={newParticipant}
                onChange={(e) => setNewParticipant(e.target.value)}
                placeholder="Participant segment & anchor category (no PII)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Real task attempted on MVP"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              <input
                type="text"
                value={newWorked}
                onChange={(e) => setNewWorked(e.target.value)}
                placeholder="What worked well"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              <input
                type="text"
                value={newFriction}
                onChange={(e) => setNewFriction(e.target.value)}
                placeholder="Friction observed"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <input
                type="text"
                value={newIteration}
                onChange={(e) => setNewIteration(e.target.value)}
                placeholder="Planned change for next iteration"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newParticipant.trim() || !newTask.trim()}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                Save Test Observation
              </button>
            </div>
          </form>
        </div>
      )}

      {mvpSubTab === 'governance' && (
        <div className="space-y-8">
          {/* Part 7 Success Metrics */}
          <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <p className="text-xs font-medium text-teal-800">
                Part 7 · Business Metric, Leading Indicators & Agent Guardrails
              </p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                {SUCCESS_METRICS_FRAMEWORK.northStar.name}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {SUCCESS_METRICS_FRAMEWORK.northStar.definition}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {SUCCESS_METRICS_FRAMEWORK.leadingIndicators.map((li) => (
                <div
                  key={li.metric}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-1.5"
                >
                  <p className="text-xs font-semibold text-slate-900">{li.metric}</p>
                  <p className="text-xs text-slate-700">{li.definition}</p>
                  <p className="text-[11px] text-slate-500 pt-1">{li.rationale}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Agent Tool Precision & Anti-Over-Nudging Guardrails
              </h3>
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {SUCCESS_METRICS_FRAMEWORK.agentAndGuardrailMetrics.map((gm) => (
                  <div
                    key={gm.metric}
                    className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-0.5 max-w-2xl">
                      <p className="text-xs font-semibold text-slate-900">{gm.metric}</p>
                      <p className="text-xs text-slate-600">{gm.definition}</p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-teal-800 whitespace-nowrap shrink-0">
                      {gm.target}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Part 8 Risks & Mitigations */}
          <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Part 8 · Failure Modes, Risks & Mitigation Plans
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="px-6 py-3 font-medium">Risk</th>
                    <th className="px-4 py-3 font-medium">Severity</th>
                    <th className="px-4 py-3 font-medium">Failure Mechanism</th>
                    <th className="px-6 py-3 font-medium">Mitigation Plan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {RISKS_AND_MITIGATIONS.map((r) => (
                    <tr key={r.risk}>
                      <td className="px-6 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                        {r.risk}
                      </td>
                      <td
                        className={`px-4 py-3.5 font-medium whitespace-nowrap ${
                          r.severity === 'High' ? 'text-rose-800' : 'text-amber-800'
                        }`}
                      >
                        {r.severity}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{r.mechanism}</td>
                      <td className="px-6 py-3.5 text-slate-800">{r.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
