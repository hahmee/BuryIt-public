import type { ReportReason } from '@/gql/graphql';

export interface ReportReasonOption {
  value: ReportReason;
  label: string;
  emoji: string;
}

// OCP: 새 사유 추가 시 이 배열만 확장하면 UI와 mutation 양쪽 모두 반영됨
export const REPORT_REASONS: readonly ReportReasonOption[] = [
  { value: 'HARASSMENT', label: 'Harassment / Targeting', emoji: '🚫' },
  { value: 'SPAM', label: 'Spam / Advertising', emoji: '📢' },
  { value: 'FALSE_INFO', label: 'False Information', emoji: '❌' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate Content', emoji: '🔞' },
  { value: 'PRIVACY', label: 'Privacy Violation', emoji: '🔒' },
  { value: 'OTHER', label: 'Other', emoji: '📝' }
] as const;
