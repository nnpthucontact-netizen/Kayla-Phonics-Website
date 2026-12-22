import React, { useState } from 'react';
import { BookOpen, Check, ChevronDown, ChevronUp, Clock, Sparkles, Target } from 'lucide-react';
import { CURRICULUM_ROADMAP } from '../../data/curriculumRoadmap';
import { LangCode, PlanId, TOWN_TRANSLATIONS } from '../../data/translations';

interface CurriculumRoadmapProps {
  lang: LangCode;
  mode: 'roadmap' | 'plans';
  onChoosePlanForEnrollment: (planId: PlanId) => void;
}

export const CurriculumRoadmap: React.FC<CurriculumRoadmapProps> = ({
  lang,
  mode,
  onChoosePlanForEnrollment,
}) => {
  const [openSampleId, setOpenSampleId] = useState<string>('phonemic-awareness');

  const t = TOWN_TRANSLATIONS[lang].school;
  const roadmap = CURRICULUM_ROADMAP[lang];

  if (mode === 'plans') {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2" data-testid="curriculum-plans-grid">
        {t.plans.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E2A99D]/45 bg-[#FFFDF9] p-5"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#6B7E66]">
                <span className="tabular-nums">{plan.code}</span>
                <span className="text-[#C66B5B]">{plan.age}</span>
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-[#3E4C3B]">{plan.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#54664F]">{plan.description}</p>

              <ul className="mt-4 space-y-1.5 border-t border-[#E2A99D]/30 pt-3 text-xs font-medium text-[#4C5C48]">
                {plan.highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B8759]"
                      aria-hidden="true"
                    />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onChoosePlanForEnrollment(plan.id)}
              className="mt-5 min-h-[40px] w-full rounded-xl bg-[#C66B5B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#AE5849] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66B5B] cursor-pointer"
            >
              {t.enrollThisPlan}
            </button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="rounded-2xl border border-[#E2A99D]/35 bg-[#FFF9F7] px-4 py-3 text-xs font-medium leading-relaxed text-[#564440] sm:text-sm">
        {roadmap.roadmapIntro}
      </p>

      <div className="space-y-3" data-testid="curriculum-roadmap-list">
        {roadmap.stages.map((stage) => {
          const sampleOpen = openSampleId === stage.id;
          return (
            <div
              key={stage.id}
              className="rounded-2xl border border-[#E2A99D]/45 bg-[#FFFDF9] p-4 transition-shadow hover:shadow-xs sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FCEEEB] font-display text-sm font-bold text-[#B85747] tabular-nums">
                    {stage.stageNumber}
                  </span>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#C66B5B]">
                      {stage.ageRange}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#3E4C3B] sm:text-lg">
                      {stage.title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenSampleId(sampleOpen ? '' : stage.id)}
                  aria-expanded={sampleOpen}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-[#E2A99D]/55 bg-[#FFF6F4] px-3 py-1.5 text-xs font-semibold text-[#B85747] transition-colors hover:bg-[#FCE8E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66B5B] cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sampleOpen ? roadmap.hideSampleBtn : roadmap.viewSampleBtn}</span>
                  {sampleOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-2.5 border-t border-[#E2A99D]/25 pt-3 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-[#F9FBF7] p-2.5">
                  <div className="flex items-center gap-1.5 font-bold text-[#4E694B]">
                    <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{roadmap.goalLabel}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#4C5C48]">{stage.goal}</p>
                </div>
                <div className="rounded-xl bg-[#FFF9F4] p-2.5">
                  <div className="flex items-center gap-1.5 font-bold text-[#B85747]">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{roadmap.milestoneLabel}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#4C5C48]">{stage.milestone}</p>
                </div>
                <div className="rounded-xl bg-[#F4F8FD] p-2.5">
                  <div className="flex items-center gap-1.5 font-bold text-[#3C6E96]">
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{roadmap.montessoriLabel}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#4C5C48]">{stage.montessoriActivity}</p>
                </div>
              </div>

              {sampleOpen && (
                <div
                  data-testid={`sample-lesson-${stage.id}`}
                  className="mt-4 rounded-2xl border border-[#8EB685]/45 bg-[#F7FBF4] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-display text-sm font-bold text-[#3E4C3B]">
                      {roadmap.sampleTitlePrefix}: {stage.sampleLesson.title}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#8EB685]/35 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#5B8759]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>{stage.sampleLesson.duration}</span>
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#5B8759]">
                      {roadmap.sampleWordsLabel}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {stage.sampleLesson.targetSoundsOrWords.map((w) => (
                        <span
                          key={w}
                          className="rounded-lg border border-[#8EB685]/40 bg-white px-2.5 py-1 text-xs font-semibold text-[#3E4C3B]"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#5B8759]">
                      {roadmap.sampleStepsLabel}
                    </div>
                    <ol className="mt-1.5 space-y-1 text-xs text-[#465742]">
                      {stage.sampleLesson.steps.map((step, idx) => (
                        <li key={step} className="flex items-start gap-2">
                          <span className="font-bold text-[#5B8759] tabular-nums">{idx + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <p className="mt-3 rounded-xl border border-[#8EB685]/25 bg-white/90 px-3 py-2 text-xs text-[#4C5C48]">
                    <span className="font-bold text-[#5B8759]">{roadmap.sampleTipLabel}: </span>
                    {stage.sampleLesson.parentTip}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end border-t border-[#E2A99D]/30 pt-4">
        <button
          type="button"
          onClick={() => onChoosePlanForEnrollment('phonics-cvc')}
          className="min-h-[42px] rounded-xl bg-[#C66B5B] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#AE5849] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66B5B] cursor-pointer"
        >
          {t.enrollThisPlan}
        </button>
      </div>
    </div>
  );
};
