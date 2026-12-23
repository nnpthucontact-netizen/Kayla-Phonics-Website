/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { LandmarkId, LangCode, PlanId } from './data/translations';
import { TownSectionId } from './three/townPaths';
import { TownHeader } from './components/TownHeader';
import { TownMap } from './components/TownMap';
import { ContactChannelsBar } from './components/ContactChannelsBar';
import { TeachingAreasDropdown } from './components/TeachingAreasDropdown';

const HouseOfCoffeeModal = lazy(() =>
  import('./components/HouseOfCoffeeModal').then((m) => ({ default: m.HouseOfCoffeeModal }))
);
const SchoolOfJoyModal = lazy(() =>
  import('./components/SchoolOfJoyModal').then((m) => ({ default: m.SchoolOfJoyModal }))
);
const PostOfficeModal = lazy(() =>
  import('./components/PostOfficeModal').then((m) => ({ default: m.PostOfficeModal }))
);
const GardenOfFeedbackModal = lazy(() =>
  import('./components/GardenOfFeedbackModal').then((m) => ({
    default: m.GardenOfFeedbackModal,
  }))
);
const ReceptionistModal = lazy(() =>
  import('./components/ReceptionistModal').then((m) => ({ default: m.ReceptionistModal }))
);
const InspirationModal = lazy(() =>
  import('./components/InspirationModal').then((m) => ({ default: m.InspirationModal }))
);
const StudentFishPondModal = lazy(() =>
  import('./components/StudentFishPondModal').then((m) => ({ default: m.StudentFishPondModal }))
);
const PlaygroundModal = lazy(() =>
  import('./components/PlaygroundModal').then((m) => ({ default: m.PlaygroundModal }))
);
const ShopHouseModal = lazy(() =>
  import('./components/ShopHouseModal').then((m) => ({ default: m.ShopHouseModal }))
);

export default function App() {
  const [lang, setLang] = useState<LangCode>('vi');
  const [activeLandmark, setActiveLandmark] = useState<LandmarkId | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('phonics-cvc');
  const [enrollmentGoal, setEnrollmentGoal] = useState<string>('');
  const [inspirationOpen, setInspirationOpen] = useState(false);
  const [studentPondOpen, setStudentPondOpen] = useState(false);
  const [cafeInitialTutorId, setCafeInitialTutorId] = useState<string | undefined>(undefined);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const handleOpenLandmark = (id: LandmarkId | null) => {
    setInspirationOpen(false);
    setStudentPondOpen(false);
    if (id === 'house-of-coffee') {
      setCafeInitialTutorId(undefined);
    }
    setActiveLandmark(id);
  };

  const handleOpenPartnerPond = () => {
    setInspirationOpen(false);
    setActiveLandmark(null);
    setStudentPondOpen(true);
  };

  const handleOpenInspiration = () => {
    setActiveLandmark(null);
    setStudentPondOpen(false);
    setInspirationOpen(true);
  };

  const handleChoosePlan = (planId: PlanId, prefillGoal?: string) => {
    setSelectedPlan(planId);
    if (prefillGoal !== undefined) {
      setEnrollmentGoal(prefillGoal);
    }
    handleOpenLandmark('receptionist');
  };

  const activeSectionHighlight: TownSectionId | null = studentPondOpen
    ? 'lagoon'
    : activeLandmark;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#D2ECC2] text-[#3E4C3B]">
      <TownHeader
        lang={lang}
        onChangeLang={setLang}
        activeLandmark={activeLandmark}
        inspirationOpen={inspirationOpen}
        onSelectLandmark={handleOpenLandmark}
        onOpenInspiration={handleOpenInspiration}
      />

      <TownMap
        lang={lang}
        activeSectionHighlight={activeSectionHighlight}
        onOpenLandmark={(id) => handleOpenLandmark(id)}
        onOpenPartnerPond={handleOpenPartnerPond}
        onOpenInspiration={handleOpenInspiration}
      />

      <footer className="relative z-20 shrink-0 border-t border-[#7CA678]/35 bg-[#FCF9F0] px-3 py-1.5 sm:px-5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <TeachingAreasDropdown lang={lang} />
          <div className="flex items-center justify-end gap-2">
            <ContactChannelsBar lang={lang} variant="compact" popoverPosition="top" />
          </div>
        </div>
      </footer>

      <Suspense fallback={null}>
        {activeLandmark === 'house-of-coffee' && (
          <HouseOfCoffeeModal
            open
            onClose={() => setActiveLandmark(null)}
            lang={lang}
            initialTutorId={cafeInitialTutorId}
            onExploreCurriculum={() => handleOpenLandmark('school-of-joy')}
            onBookTrial={() => handleOpenLandmark('receptionist')}
          />
        )}

        {activeLandmark === 'school-of-joy' && (
          <SchoolOfJoyModal
            open
            onClose={() => setActiveLandmark(null)}
            lang={lang}
            onChoosePlanForEnrollment={handleChoosePlan}
          />
        )}

        {activeLandmark === 'post-office' && (
          <PostOfficeModal
            open
            onClose={() => setActiveLandmark(null)}
            lang={lang}
            onGoToReceptionist={() => handleOpenLandmark('receptionist')}
          />
        )}

        {activeLandmark === 'garden-of-feedback' && (
          <GardenOfFeedbackModal
            open
            onClose={() => setActiveLandmark(null)}
            lang={lang}
          />
        )}

        {activeLandmark === 'receptionist' && (
          <ReceptionistModal
            open
            onClose={() => setActiveLandmark(null)}
            lang={lang}
            selectedPlan={selectedPlan}
            initialGoal={enrollmentGoal}
            onChangePlan={setSelectedPlan}
          />
        )}


        {activeLandmark === 'playground' && (
          <PlaygroundModal
            open
            onClose={() => setActiveLandmark(null)}
            lang={lang}
            onGoToShopHouse={() => handleOpenLandmark('shop-house')}
            onGoToSchool={() => handleOpenLandmark('school-of-joy')}
          />
        )}

        {activeLandmark === 'shop-house' && (
          <ShopHouseModal
            open
            onClose={() => setActiveLandmark(null)}
            lang={lang}
            onGoToReceptionist={() => handleOpenLandmark('receptionist')}
          />
        )}

        {studentPondOpen && (
          <StudentFishPondModal
            open
            onClose={() => setStudentPondOpen(false)}
            lang={lang}
          />
        )}

        {inspirationOpen && (
          <InspirationModal
            open
            onClose={() => setInspirationOpen(false)}
            lang={lang}
            onExploreCurriculum={() => handleOpenLandmark('school-of-joy')}
            onBookTrial={() => handleOpenLandmark('receptionist')}
          />
        )}
      </Suspense>
    </div>
  );
}
