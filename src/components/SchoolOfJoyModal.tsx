import React from 'react';
import type { LangCode, PlanId } from '../data/translations';
import { BookLibraryGallery } from './library/BookLibraryGallery';

interface SchoolOfJoyModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  onChoosePlanForEnrollment: (planId: PlanId, prefillGoal?: string) => void;
}

export const SchoolOfJoyModal: React.FC<SchoolOfJoyModalProps> = ({
  open,
  onClose,
  lang,
  onChoosePlanForEnrollment,
}) => {
  if (!open) return null;

  return (
    <BookLibraryGallery
      open={open}
      onClose={onClose}
      lang={lang}
      onChoosePlanForEnrollment={onChoosePlanForEnrollment}
    />
  );
};
