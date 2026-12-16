import { createContext } from 'react';
import type { PrivacyNoticeContextValue } from '@/types/privacy';

export const PrivacyNoticeContext = createContext<PrivacyNoticeContextValue | null>(null);
