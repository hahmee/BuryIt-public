type Options = { fallback?: string };

const ALLOWED_PATH = /^\/[^/\\]/;
// eslint-disable-next-line no-control-regex -- intentionally detects CR/LF/NUL/DEL etc. in user input
const CONTROL_CHARS = /[\x00-\x1f\x7f]/;

function isSafePath(value: string): boolean {
  if (!ALLOWED_PATH.test(value)) return false;
  if (CONTROL_CHARS.test(value)) return false;
  return true;
}

export function safeReturnTo(
  input: string | null | undefined,
  opts?: Options
): string {
  const fallback = opts?.fallback ?? '/';
  if (input == null) return fallback;

  const trimmed = input.trim();
  if (!trimmed) return fallback;

  if (!isSafePath(trimmed)) return fallback;

  let decoded: string;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return fallback;
  }

  if (decoded !== trimmed && !isSafePath(decoded)) return fallback;

  return trimmed;
}
