import { toSeconds } from '@/lib/toSeconds';

const EXPIRES_IN_RAW = process.env.SECURITY__EXPIRES_IN ?? '200s';
const REFRESH_IN_RAW = process.env.SECURITY__REFRESH_IN ?? '7d';

export const ACCESS_MAX_AGE_SEC = toSeconds(EXPIRES_IN_RAW, 200);
export const REFRESH_MAX_AGE_SEC = toSeconds(REFRESH_IN_RAW, 60 * 60 * 24 * 7);
