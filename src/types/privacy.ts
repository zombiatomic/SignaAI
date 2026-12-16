export type PrivacyNoticeDecision = 'pending' | 'accepted_draft' | 'rejected';

export interface PrivacyNoticeContextValue {
  decision: PrivacyNoticeDecision;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  acceptNoticeDraft: () => void;
  rejectNoticeDraft: () => void;
  resetNoticeDecision: () => void;
}
