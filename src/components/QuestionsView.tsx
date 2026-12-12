import React, { useState } from 'react';
import { DISCOVERY_QUESTIONS, VERBATIM_QUOTES } from '../data/discoveryCorpus';
import type { CityTier, HouseholdType, ServiceCategory } from '../types/discovery';

interface QuestionsViewProps {
  selectedCategory: ServiceCategory;
  selectedCityTier: CityTier;
  selectedHousehold: HouseholdType;
}

export const QuestionsView: React.FC<QuestionsViewProps> = ({
  selectedCategory,
  selectedCityTier,
  selectedHousehold,
}) => {
  const [activeId, setActiveId] = useState<string>(DISCOVERY_QUESTIONS[0].id);

  const activeQ =
    DISCOVERY_QUESTIONS.find((q) => q.id === activeId) ?? DISCOVERY_QUESTIONS[0];

  const filteredQuotes = VERBATIM_QUOTES.filter((q) => {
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
  });

  const linkedQuotes = filteredQuotes.filter((q) => activeQ.quoteIds.includes(q.id));
  const fallbackQuotes = VERBATIM_QUOTES.filter((q) => activeQ.quoteIds.includes(q.id));
  const displayQuotes = linkedQuotes.length > 0 ? linkedQuotes : fallbackQuotes;

  return (
    <div className="space-y-8">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-teal-800">
          8-Question Discovery Synthesis · Returners vs. Non-Returners
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          Core Consumer Behavior & Outside-App Answers
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          Structured synthesis across every core discovery question—contrasting customers who
          return within 90 days against silent non-returners and off-app alternatives.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left index of 8 questions */}
        <div className="lg:col-span-4 space-y-1.5">
          {DISCOVERY_QUESTIONS.map((q) => {
            const isSelected = q.id === activeId;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveId(q.id)}
                className={`w-full rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-slate-900 bg-white text-slate-900'
                    : 'border-slate-200 bg-white/60 text-slate-700 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                    {q.indexLabel}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-snug text-slate-900">
                      {q.shortTitle}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{q.question}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right detail view */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <p className="font-mono text-xs text-slate-500">
                Question {activeQ.indexLabel} of 08
              </p>
              <h2 className="mt-1 text-xl font-semibold text-slate-900 [text-wrap:balance]">
                {activeQ.question}
              </h2>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500">Core Discovery Finding</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {activeQ.coreFinding}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                <p className="text-xs font-semibold text-teal-800">90-Day Returners</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {activeQ.returnersBehavior}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                <p className="text-xs font-semibold text-amber-800">Silent Non-Returners</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {activeQ.nonReturnersBehavior}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold text-slate-500">
                  Category, City & Household Nuance
                </h3>
                <p className="mt-1 text-sm text-slate-700">{activeQ.categoryNuance}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-500">Bias Calibration Note</h3>
                <p className="mt-1 text-sm text-slate-700">{activeQ.biasAdjustmentNote}</p>
              </div>
            </div>
          </div>

          {/* Verbatim Evidence Quotes */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h3 className="text-base font-semibold text-slate-900">
                Supporting Verbatim Customer Accounts
              </h3>
              {linkedQuotes.length === 0 && (
                <span className="text-xs text-amber-700">
                  Showing all quotes for this question (none match active sidebar filter)
                </span>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {displayQuotes.map((q) => (
                <div key={q.id} className="py-4 first:pt-1 last:pb-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-slate-700">{q.id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">{q.source}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.authorContext}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.city}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        q.outcomeType === 'Repeat Returner'
                          ? 'font-medium text-teal-800'
                          : q.outcomeType === 'Silent Non-Returner'
                            ? 'font-medium text-amber-800'
                            : 'font-medium text-rose-800'
                      }
                    >
                      {q.outcomeType}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-800">"{q.quote}"</p>
                  {q.outsideAlternative && (
                    <p className="text-xs text-slate-500">
                      Outside-app fallback: <span className="text-slate-700">{q.outsideAlternative}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
