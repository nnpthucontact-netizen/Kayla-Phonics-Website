import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Coffee, Fish, KeyRound, Lock, LogOut, ShieldCheck, Sprout, X } from 'lucide-react';
import {
  getCachedCalendarTokens,
  initGoogleCalendarAuth,
  signInWithGoogleCalendar,
  signOutGoogleCalendar,
} from '../utils/googleCalendarAuth';
import { AdminCommunityPanel } from './AdminCommunityPanel';

interface OwnerQuickAccessModalProps {
  open: boolean;
  onClose: () => void;
  initialSection: 'cafe' | 'garden' | 'pond';
  title?: string;
}

export const OwnerQuickAccessModal: React.FC<OwnerQuickAccessModalProps> = ({
  open,
  onClose,
  initialSection,
  title = 'Trung tâm Quản trị · Kayla Phonics',
}) => {
  const [authIdToken, setAuthIdToken] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState<string>('');
  const [verifiedMode, setVerifiedMode] = useState<'google' | 'code' | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [unlockedCode, setUnlockedCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    const unsubscribe = initGoogleCalendarAuth(async (user, idToken) => {
      if (!idToken) return;
      try {
        const res = await fetch('/api/admin/feedback', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (res.ok) {
          setAuthIdToken(idToken);
          setAuthEmail(user.email || '');
          setVerifiedMode('google');
          setErrorMsg('');
        } else {
          setAuthIdToken(null);
          setAuthEmail('');
          setVerifiedMode(null);
        }
      } catch {
        // Keep locked when server cannot verify
      }
    });

    const cached = getCachedCalendarTokens();
    if (cached.idToken && !unlockedCode) {
      fetch('/api/admin/feedback', {
        headers: { Authorization: `Bearer ${cached.idToken}` },
      })
        .then((res) => {
          if (res.ok) {
            setAuthIdToken(cached.idToken);
            setVerifiedMode('google');
          }
        })
        .catch(() => undefined);
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => {
      unsubscribe();
      window.removeEventListener('keydown', handleKey, true);
    };
  }, [open, onClose, unlockedCode]);

  if (!open) return null;

  const activeToken = authIdToken || unlockedCode;

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      const result = await signInWithGoogleCalendar();
      if (!result?.idToken) {
        setErrorMsg('Không thể xác thực tài khoản Google.');
        return;
      }
      const res = await fetch('/api/admin/feedback', {
        headers: { Authorization: `Bearer ${result.idToken}` },
      });
      if (res.status === 403) {
        await signOutGoogleCalendar().catch(() => undefined);
        setAuthIdToken(null);
        setAuthEmail('');
        setVerifiedMode(null);
        setErrorMsg(
          'Tài khoản Google này không có quyền Quản trị. Vui lòng đăng nhập bằng email chủ quán nnpthu.contact@gmail.com.'
        );
        return;
      }
      if (!res.ok) {
        setErrorMsg('Máy chủ chưa xác thực được phiên đăng nhập Google. Hãy thử lại.');
        return;
      }
      setAuthIdToken(result.idToken);
      setAuthEmail(result.user.email || 'nnpthu.contact@gmail.com');
      setVerifiedMode('google');
    } catch {
      setErrorMsg('Đăng nhập Google chưa hoàn tất.');
    } finally {
      setBusy(false);
    }
  };

  const handleUnlockCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/feedback', {
        headers: { Authorization: `Bearer ${trimmed}` },
      });
      if (!res.ok) {
        setErrorMsg('Mã truy cập quản trị chưa đúng hoặc chưa được thiết lập trên máy chủ.');
        return;
      }
      setUnlockedCode(trimmed);
      setVerifiedMode('code');
      setCodeInput('');
    } catch {
      setErrorMsg('Không thể kết nối máy chủ để xác thực.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthIdToken(null);
    setAuthEmail('');
    setUnlockedCode('');
    setVerifiedMode(null);
    setErrorMsg('');
    if (verifiedMode === 'google') {
      await signOutGoogleCalendar().catch(() => undefined);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="kp-motion-backdrop fixed inset-0 z-[70] flex items-center justify-center bg-[#2E3A2B]/55 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid="owner-quick-access-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="kp-motion-modal flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-[#CBBBA1] bg-[#FFFDF8] shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-[#E7DCC9] bg-[#F7F1E5] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2 text-sm font-bold text-[#3E4C3B]">
            {activeToken ? (
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#497A47]" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4 shrink-0 text-[#5B8759]" aria-hidden="true" />
            )}
            <span className="truncate">{title}</span>
          </div>
          <div className="flex items-center gap-2">
            {activeToken && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#D4C3A8] bg-white px-2.5 text-[11px] font-bold text-[#5C4E3E] hover:bg-[#FAF5EB] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đăng xuất</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-[#3E4C3B] hover:bg-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {!activeToken ? (
            <div className="mx-auto max-w-md space-y-4 py-3">
              <div className="space-y-1.5 text-center">
                <h4 className="font-display text-base font-bold text-[#2F3F2C]">
                  Đăng nhập Quản trị thật · Kayla Phonics
                </h4>
                <p className="text-xs leading-relaxed text-[#5A6C56]">
                  Quyền quản trị được xác thực trực tiếp ở máy chủ. Chỉ tài khoản Google chủ quán{' '}
                  <strong className="text-[#2F3F2C]">nnpthu.contact@gmail.com</strong> mới được phép
                  thêm hoặc chỉnh sửa dữ liệu.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#E5D8C3] bg-[#FBF6EC] p-2.5 text-center text-[11px] font-semibold text-[#5A4C3C]">
                <div className="flex flex-col items-center gap-1">
                  <Coffee className="h-4 w-4 text-[#7C5A3A]" aria-hidden="true" />
                  <span>Gia sư Cafe</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Fish className="h-4 w-4 text-[#3B82A6]" aria-hidden="true" />
                  <span>Hồ cá học viên</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Sprout className="h-4 w-4 text-[#4E7B48]" aria-hidden="true" />
                  <span>Vườn Feedback</span>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                data-testid="owner-google-signin-btn"
                className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#4E7B48]/40 bg-[#4E7B48] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#3F673A] disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Đăng nhập bằng Google (Chủ quán)</span>
              </button>

              <div className="flex items-center gap-2 text-[11px] text-[#807361]">
                <span className="h-px flex-1 bg-[#E5D8C3]" />
                <span>hoặc mã dự phòng</span>
                <span className="h-px flex-1 bg-[#E5D8C3]" />
              </div>

              <form onSubmit={handleUnlockCode} className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound
                    className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#6B7E67]"
                    aria-hidden="true"
                  />
                  <input
                    type="password"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Mã truy cập quản trị"
                    className="min-h-[38px] w-full rounded-xl border border-[#7CA678]/40 bg-white pl-8 pr-3 text-xs text-[#3E4C3B]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-xl border border-[#5B8759]/40 bg-white px-4 text-xs font-bold text-[#3D5D38] hover:bg-[#F2F8EE] disabled:opacity-60 cursor-pointer"
                >
                  Mở khóa
                </button>
              </form>

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#D87C74]/40 bg-[#FFF2F0] px-3 py-2 text-xs font-semibold text-[#9F3D34]"
                >
                  {errorMsg}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7CA678]/35 bg-[#EFF8EB] px-3.5 py-2 text-xs text-[#2F4D2D]">
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-[#497A47]" aria-hidden="true" />
                  <span>
                    Đã xác thực quyền Admin
                    {authEmail ? `: ${authEmail}` : verifiedMode === 'code' ? ' (bằng mã dự phòng)' : ''}
                  </span>
                </span>
                <span className="text-[11px] font-medium text-[#4A6B47]">
                  Mọi thay đổi được lưu trực tiếp trên máy chủ
                </span>
              </div>
              <AdminCommunityPanel authToken={activeToken} initialSection={initialSection} />
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
