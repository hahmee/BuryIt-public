import { describe, it, expect } from 'vitest';
import { burialSchema } from './burial.schema';

function validBurial(overrides: Record<string, unknown> = {}) {
  return {
    burialStyle: 'tombstone',
    title: '나의 첫 번째 묘비',
    deathDate: new Date('2024-01-01'),
    story: '10자 이상의 이야기를 여기에 씁니다.',
    location: {
      name: '서울',
      lat: 37.5665,
      lng: 126.978
    },
    ...overrides
  };
}

describe('burialSchema', () => {
  describe('필수 필드', () => {
    it('최소 필수 필드만 있으면 parse 성공한다 (burialStyle + title + deathDate + story + location)', () => {
      const result = burialSchema.safeParse(validBurial());
      expect(result.success).toBe(true);
    });

    it('burialStyle 누락 시 실패한다', () => {
      const input = validBurial();
      delete (input as Record<string, unknown>).burialStyle;
      const result = burialSchema.safeParse(input);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('burialStyle');
      }
    });

    it('title 누락 시 실패한다', () => {
      const input = validBurial();
      delete (input as Record<string, unknown>).title;
      const result = burialSchema.safeParse(input);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('title');
      }
    });

    it('deathDate 누락 시 실패한다', () => {
      const input = validBurial();
      delete (input as Record<string, unknown>).deathDate;
      const result = burialSchema.safeParse(input);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('deathDate');
      }
    });

    it('story 누락 시 실패한다', () => {
      const input = validBurial();
      delete (input as Record<string, unknown>).story;
      const result = burialSchema.safeParse(input);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('story');
      }
    });

    it('location 누락 시 실패한다', () => {
      const input = validBurial();
      delete (input as Record<string, unknown>).location;
      const result = burialSchema.safeParse(input);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('location');
      }
    });
  });

  describe('문자열 길이 제약', () => {
    it('title 이 2자 이하이면 실패한다', () => {
      const result = burialSchema.safeParse(validBurial({ title: '두자' }));
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('title');
      }
    });

    it('title 이 3자면 성공한다', () => {
      const result = burialSchema.safeParse(validBurial({ title: '세글자' }));
      expect(result.success).toBe(true);
    });

    it('title 이 100자면 성공한다', () => {
      const result = burialSchema.safeParse(
        validBurial({ title: 'a'.repeat(100) })
      );
      expect(result.success).toBe(true);
    });

    it('title 이 101자면 실패한다', () => {
      const result = burialSchema.safeParse(
        validBurial({ title: 'a'.repeat(101) })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('title');
      }
    });

    it('story 가 9자 이하이면 실패한다', () => {
      const result = burialSchema.safeParse(
        validBurial({ story: '123456789' })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('story');
      }
    });

    it('story 가 10자면 성공한다', () => {
      const result = burialSchema.safeParse(
        validBurial({ story: '1234567890' })
      );
      expect(result.success).toBe(true);
    });

    it('story 가 500자면 성공한다', () => {
      const result = burialSchema.safeParse(
        validBurial({ story: 'a'.repeat(500) })
      );
      expect(result.success).toBe(true);
    });

    it('story 가 501자면 실패한다', () => {
      const result = burialSchema.safeParse(
        validBurial({ story: 'a'.repeat(501) })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('story');
      }
    });

    it('anonymousName 이 1자면 실패한다 (min 2)', () => {
      const result = burialSchema.safeParse(
        validBurial({ anonymousName: 'a' })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('anonymousName');
      }
    });

    it('anonymousName 이 31자면 실패한다 (max 30)', () => {
      const result = burialSchema.safeParse(
        validBurial({ anonymousName: 'a'.repeat(31) })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('anonymousName');
      }
    });
  });

  describe('enum 제약', () => {
    it('burialStyle 이 정의된 9종이 아니면 실패한다', () => {
      const result = burialSchema.safeParse(
        validBurial({ burialStyle: 'invalid-style' })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('burialStyle');
      }
    });

    it.each([
      'tombstone',
      'mummy',
      'viking',
      'dia-de-muertos',
      'sky-lantern',
      'burial-mound',
      'coffin',
      'urn',
      'ghost'
    ])('burialStyle = %s 면 성공한다', (style) => {
      const result = burialSchema.safeParse(
        validBurial({ burialStyle: style })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('location 중첩 검증', () => {
    it('location.lat 누락 시 실패한다', () => {
      const result = burialSchema.safeParse(
        validBurial({
          location: { name: '서울', lng: 126.978 }
        })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path.join('.'));
        expect(paths.some((p) => p.includes('location'))).toBe(true);
      }
    });

    it('location.lng 누락 시 실패한다', () => {
      const result = burialSchema.safeParse(
        validBurial({
          location: { name: '서울', lat: 37.5665 }
        })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path.join('.'));
        expect(paths.some((p) => p.includes('location'))).toBe(true);
      }
    });

    it('location.placeTypes 가 빈 배열이어도 성공한다', () => {
      const result = burialSchema.safeParse(
        validBurial({
          location: {
            name: '서울',
            lat: 37.5665,
            lng: 126.978,
            placeTypes: []
          }
        })
      );
      expect(result.success).toBe(true);
    });

    it('선택 필드 (continent, country, address, googlePlaceId 등) 가 모두 없어도 성공한다', () => {
      const result = burialSchema.safeParse(
        validBurial({
          location: {
            name: '서울',
            lat: 37.5665,
            lng: 126.978
          }
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('hashtags', () => {
    it('hashtags 가 5개면 성공한다', () => {
      const result = burialSchema.safeParse(
        validBurial({ hashtags: ['a', 'b', 'c', 'd', 'e'] })
      );
      expect(result.success).toBe(true);
    });

    it('hashtags 가 6개면 실패한다 (max 5)', () => {
      const result = burialSchema.safeParse(
        validBurial({ hashtags: ['a', 'b', 'c', 'd', 'e', 'f'] })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('hashtags');
      }
    });

    it('hashtags 누락 시에도 성공한다 (optional)', () => {
      const input = validBurial();
      delete (input as Record<string, unknown>).hashtags;
      const result = burialSchema.safeParse(input);
      expect(result.success).toBe(true);
    });
  });
});
