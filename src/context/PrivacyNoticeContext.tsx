import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { APP_CONFIG } from '@/config/appConfig';
import type { PrivacyNoticeContextValue, PrivacyNoticeDecision } from '@/types/privacy';
import { PrivacyNoticeContext } from './privacyNoticeContextInstance';

function loadInitialDecision(): PrivacyNoticeDecision {
  if (typeof window === 'undefined') return 'pending';
  try {
    const raw = window.sessionStorage.getItem(APP_CONFIG.storageKeys.privacyDraftSession);
    if (raw === 'accepted_draft' || raw === 'rejected') {
      return raw;
    }
  } catch {
    // Continuar con estado pendiente
  }
  return 'pending';
}

/**
 * Estado visual temporal del borrador del aviso de privacidad en Entrega 1.1.
 * No registra consentimientos jurídicos reales ni activa la cámara.
 * La gestión definitiva del consentimiento se implementará en la Entrega 1.3.
 */
export function PrivacyNoticeProvider({ children }: { children: ReactNode }) {
  const [decision, setDecision] = useState<PrivacyNoticeDecision>(loadInitialDecision);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const persistSessionDecision = useCallback((next: PrivacyNoticeDecision) => {
    setDecision(next);
    if (typeof window === 'undefined') return;
    try {
      if (next === 'pending') {
        window.sessionStorage.removeItem(APP_CONFIG.storageKeys.privacyDraftSession);
      } else {
        window.sessionStorage.setItem(APP_CONFIG.storageKeys.privacyDraftSession, next);
      }
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
  }, []);

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  const acceptNoticeDraft = useCallback(() => {
    persistSessionDecision('accepted_draft');
    setIsModalOpen(false);
  }, [persistSessionDecision]);

  const rejectNoticeDraft = useCallback(() => {
    persistSessionDecision('rejected');
    setIsModalOpen(false);
  }, [persistSessionDecision]);

  const resetNoticeDecision = useCallback(() => {
    persistSessionDecision('pending');
  }, [persistSessionDecision]);

  const value = useMemo<PrivacyNoticeContextValue>(
    () => ({
      decision,
      isModalOpen,
      openModal,
      closeModal,
      acceptNoticeDraft,
      rejectNoticeDraft,
      resetNoticeDecision,
    }),
    [
      decision,
      isModalOpen,
      openModal,
      closeModal,
      acceptNoticeDraft,
      rejectNoticeDraft,
      resetNoticeDecision,
    ],
  );

  return <PrivacyNoticeContext.Provider value={value}>{children}</PrivacyNoticeContext.Provider>;
}
