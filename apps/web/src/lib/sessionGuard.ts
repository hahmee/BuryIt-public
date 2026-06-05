import type { OperationResult } from '@urql/core';

const ME_OPERATION_NAME = 'Me';

function isMeOperation(result: OperationResult): boolean {
  return result.operation.query.definitions.some((def) => {
    if (def.kind !== 'OperationDefinition') return false;
    return (
      (def as { name?: { value?: string } }).name?.value === ME_OPERATION_NAME
    );
  });
}

export function shouldRedirectToSignIn(result: OperationResult): boolean {
  if (isMeOperation(result)) return false;

  const status = (result.error?.response as { status?: number } | undefined)
    ?.status;
  if (status === 401) return true;

  const data = result.data as { code?: string } | null | undefined;
  if (data?.code === 'SESSION_EXPIRED') return true;

  return false;
}
