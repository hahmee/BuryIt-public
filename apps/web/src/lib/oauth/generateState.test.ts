import { describe, it, expect } from 'vitest';
import { generateOAuthState } from './generateState';

describe('generateOAuthState', () => {
  it('길이가 정확히 24자', () => {
    expect(generateOAuthState()).toHaveLength(24);
  });

  it('base64url 문자셋만 사용한다 (A-Z a-z 0-9 _ -)', () => {
    for (let i = 0; i < 20; i++) {
      expect(generateOAuthState()).toMatch(/^[A-Za-z0-9_-]{24}$/);
    }
  });

  it('100회 호출 시 모두 unique 하다', () => {
    const set = new Set<string>();
    for (let i = 0; i < 100; i++) {
      set.add(generateOAuthState());
    }
    expect(set.size).toBe(100);
  });

  it('두 호출이 서로 다르다 (스모크)', () => {
    expect(generateOAuthState()).not.toBe(generateOAuthState());
  });
});
