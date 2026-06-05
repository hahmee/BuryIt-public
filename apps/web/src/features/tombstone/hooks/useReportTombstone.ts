'use client';

import { useMutation } from 'urql';
import type { ReportReason } from '@/gql/graphql';
import { REPORT_TOMBSTONE_MUTATION } from '../api/mutations';

interface SubmitReportInput {
  tombstoneId: string;
  reason: ReportReason;
  description?: string;
}

interface UseReportTombstoneResult {
  submit: (
    input: SubmitReportInput
  ) => Promise<{ ok: boolean; error?: string }>;
  fetching: boolean;
}

export function useReportTombstone(): UseReportTombstoneResult {
  const [{ fetching }, reportTombstone] = useMutation(
    REPORT_TOMBSTONE_MUTATION
  );

  const submit = async (input: SubmitReportInput) => {
    const result = await reportTombstone({
      input: {
        tombstoneId: input.tombstoneId,
        reason: input.reason,
        description: input.description || undefined
      }
    });

    if (result.error) {
      return {
        ok: false,
        error:
          result.error.graphQLErrors?.[0]?.message || 'Failed to submit report'
      };
    }

    return { ok: true };
  };

  return { submit, fetching };
}
