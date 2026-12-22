import React, { useState } from 'react';
import { BookOpenCheck, CheckCircle2, Info, Lightbulb, PenTool, Search } from 'lucide-react';
import type {
  HomePracticeJourneyCopy,
  WritingSkillsSectionCopy,
} from '../../data/greatWritingCurriculum';

interface GreatWritingSkillsSectionProps {
  skillsCopy: WritingSkillsSectionCopy;
  homePracticeCopy: HomePracticeJourneyCopy;
}

export const GreatWritingSkillsSection: React.FC<GreatWritingSkillsSectionProps> = ({
  skillsCopy,
  homePracticeCopy,
}) => {
  const [activeSkillId, setActiveSkillId] = useState(skillsCopy.skills[0]?.id ?? 'grammar');
  const activeSkill =
    skillsCopy.skills.find((s) => s.id === activeSkillId) ?? skillsCopy.skills[0];

  const iconMap = {
    grammar: PenTool,
    ideas: Lightbulb,
    organization: BookOpenCheck,
    'critical-thinking': CheckCircle2,
    research: Search,
  } as const;

  return (
    <div className="space-y-6" data-testid="gw-skills-journey-section">
      {/* What Will My Child Learn? Interactive 5-Skill Matrix */}
      <section className="rounded-2xl border border-[#7CA678]/35 bg-[#FFFDF8] p-5 shadow-xs sm:p-6">
        <div>
          <h3 className="font-display text-xl font-bold text-[#2F3E2D] sm:text-2xl">
            {skillsCopy.heading}
          </h3>
          <p className="mt-1 text-sm text-[#4C5C48]">{skillsCopy.subtitle}</p>
        </div>

        <div
          className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-5"
          role="tablist"
          aria-label={skillsCopy.heading}
        >
          {skillsCopy.skills.map((skill) => {
            const Icon = iconMap[skill.id];
            const selected = skill.id === activeSkill.id;
            return (
              <button
                key={skill.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveSkillId(skill.id)}
                data-testid={`gw-skill-tab-${skill.id}`}
                className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold cursor-pointer ${
                  selected
                    ? 'border-[#3D663B] bg-[#3D663B] text-white shadow-xs'
                    : 'border-[#E2D9C8] bg-[#FCF9F2] text-[#2F3E2D] hover:bg-[#EFF5EC]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="line-clamp-2">{skill.title}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Skill Detail Card */}
        <div
          className="mt-4 rounded-2xl border border-[#7CA678]/35 bg-[#F6FAF3] p-4 sm:p-5"
          data-testid={`gw-skill-detail-${activeSkill.id}`}
        >
          <h4 className="font-display text-base font-bold text-[#2F3E2D] sm:text-lg">
            {activeSkill.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[#3E4C3B]">
            {activeSkill.parentExplanation}
          </p>

          <div className="mt-3 rounded-xl border border-[#8EB685]/45 bg-white p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#4E7B4C]">
              {skillsCopy.progressionLabel}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#465742]">
              {activeSkill.progressionFto5}
            </p>
          </div>

          <div className="mt-3 rounded-xl border border-[#C8A252]/45 bg-[#FFFDF7] p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#9A7222]">
              {activeSkill.sampleLabel}
            </div>
            <p className="mt-1 font-medium text-xs leading-relaxed text-[#2F3E2D]">
              {activeSkill.sampleText}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FAF6EC] px-3.5 py-2.5 text-xs text-[#5A4C36]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7222]" aria-hidden="true" />
          <span>{skillsCopy.nonGuaranteeNote}</span>
        </div>
      </section>

      {/* Home Practice 5-Step Journey + Kayla Supplementary Prompt Examples */}
      <section className="rounded-2xl border border-[#C8A252]/40 bg-[#FFFDF8] p-5 shadow-xs sm:p-6">
        <div className="text-xs font-bold uppercase tracking-wide text-[#9A7222]">
          {homePracticeCopy.supplementaryBadge}
        </div>
        <h3 className="font-display mt-1 text-xl font-bold text-[#2F3E2D]">
          {homePracticeCopy.heading}
        </h3>
        <p className="mt-1 text-sm text-[#4C5C48]">{homePracticeCopy.subtitle}</p>

        <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {homePracticeCopy.steps.map((step) => (
            <li
              key={step.stepNumber}
              className="flex flex-col rounded-xl border border-[#E2D9C8] bg-[#FCF9F2] p-3.5"
            >
              <span className="font-display flex h-7 w-7 items-center justify-center rounded-lg bg-[#4E7B4C] text-xs font-bold text-white tabular-nums">
                {step.stepNumber}
              </span>
              <div className="mt-2 font-display text-xs font-bold text-[#2F3E2D]">
                {step.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#54664F]">{step.description}</p>
            </li>
          ))}
        </ol>

        <div className="mt-6 border-t border-[#E2D9C8] pt-5">
          <h4 className="font-display text-base font-bold text-[#2F3E2D]">
            {homePracticeCopy.examplesHeading}
          </h4>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {homePracticeCopy.examples.map((ex) => (
              <div
                key={ex.title}
                className="rounded-xl border border-[#7CA678]/30 bg-[#FAF6EC] p-3.5"
              >
                <div className="text-[11px] font-bold text-[#4E7B4C]">{ex.levelHint}</div>
                <div className="font-display mt-0.5 text-sm font-bold text-[#2F3E2D]">
                  {ex.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#54664F]">{ex.promptNote}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
