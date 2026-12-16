import { useContext } from 'react';
import { PrivacyNoticeContext } from '@/context/privacyNoticeContextInstance';

export function usePrivacyNotice() {
  const context = useContext(PrivacyNoticeContext);
  if (!context) {
    throw new Error('usePrivacyNotice debe utilizarse dentro de un PrivacyNoticeProvider.');
  }
  return context;
}
