import React, { useEffect, useState } from 'react';
import { Check, Copy, Mail, X } from 'lucide-react';
import { LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { buildMailtoHref, KAYLA_EMAIL } from '../utils/enrollment';

interface GmailPopupModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
}

export const GmailPopupModal: React.FC<GmailPopupModalProps> = ({
  open,
  onClose,
  lang,
}) => {
  const t = TOWN_TRANSLATIONS[lang].gmailPopup;
  const [subject, setSubject] = useState(t.subjectDefault);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSubject(t.subjectDefault);
  }, [lang, t.subjectDefault]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(KAYLA_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E4C3B]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gmail-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl border-2 border-[#DF786B]/40 bg-[#FFFDF8] p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeBtn}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-[#4E5F4A] hover:bg-[#F2F6EE] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF1EF] text-[#C66B5B]">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="gmail-popup-title" className="font-display text-xl font-bold text-[#3E4C3B]">
              {t.title}
            </h2>
            <p className="text-xs font-medium text-[#60725B]">{t.subtitle}</p>
          </div>
        </div>

        <div className="mt-5 space-y-3.5">
          <div>
            <span className="block text-xs font-semibold text-[#4E5F4A]">{t.toLabel}</span>
            <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-[#7CA678]/30 bg-white px-3.5 py-2">
              <span className="text-sm font-semibold text-[#3E4C3B] select-all">
                {KAYLA_EMAIL}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EFF5EC] px-2.5 py-1 text-xs font-semibold text-[#3E4C3B] hover:bg-[#E1ECE0] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#5B8759]" aria-hidden="true" />
                    <span>{t.copiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.copyBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="gmailSubjectInput"
              className="block text-xs font-semibold text-[#4E5F4A]"
            >
              {t.subjectLabel}
            </label>
            <input
              id="gmailSubjectInput"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#7CA678]/30 bg-white px-3.5 text-sm text-[#3E4C3B]"
            />
          </div>

          <div>
            <label
              htmlFor="gmailMessageInput"
              className="block text-xs font-semibold text-[#4E5F4A]"
            >
              {t.messageLabel}
            </label>
            <textarea
              id="gmailMessageInput"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.messagePlaceholder}
              className="mt-1 w-full rounded-xl border border-[#7CA678]/30 bg-white p-3 text-sm text-[#3E4C3B]"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#7CA678]/20 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl border border-[#7CA678]/30 bg-white px-4 py-2 text-xs font-semibold text-[#4E5F4A] cursor-pointer"
          >
            {t.closeBtn}
          </button>
          <a
            href={buildMailtoHref(subject, message)}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#C66B5B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#AE5849]"
          >
            {t.openMailAppBtn}
          </a>
        </div>
      </div>
    </div>
  );
};
