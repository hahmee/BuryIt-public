import { describe, it, expect } from 'vitest';
import { safeReturnTo } from './safeReturnTo';

describe('safeReturnTo', () => {
  describe('상대 경로는 그대로 보존한다', () => {
    it('단순 path', () => {
      expect(safeReturnTo('/feed')).toBe('/feed');
    });

    it('쿼리스트링과 해시 보존', () => {
      expect(safeReturnTo('/feed?tab=hot&sort=new#top')).toBe(
        '/feed?tab=hot&sort=new#top'
      );
    });

    it('중첩 path', () => {
      expect(safeReturnTo('/grave/abc/edit')).toBe('/grave/abc/edit');
    });
  });

  describe('빈 값은 fallback 으로 떨어진다', () => {
    it('빈 문자열', () => {
      expect(safeReturnTo('')).toBe('/');
    });

    it('null', () => {
      expect(safeReturnTo(null)).toBe('/');
    });

    it('undefined', () => {
      expect(safeReturnTo(undefined)).toBe('/');
    });

    it('공백만', () => {
      expect(safeReturnTo('   ')).toBe('/');
    });
  });

  describe('절대 URL 은 거부한다 (open redirect 방지)', () => {
    it('http://', () => {
      expect(safeReturnTo('http://evil.com')).toBe('/');
    });

    it('https://', () => {
      expect(safeReturnTo('https://evil.com/path')).toBe('/');
    });

    it('대문자 스킴', () => {
      expect(safeReturnTo('HTTPS://evil.com')).toBe('/');
    });

    it('javascript: 스킴', () => {
      expect(safeReturnTo('javascript:alert(1)')).toBe('/');
    });

    it('data: 스킴', () => {
      expect(safeReturnTo('data:text/html,<script>alert(1)</script>')).toBe(
        '/'
      );
    });
  });

  describe('스킴 상대 / 백슬래시 우회를 막는다', () => {
    it('// 시작 (protocol-relative)', () => {
      expect(safeReturnTo('//evil.com')).toBe('/');
    });

    it('/\\ 시작 (혼합)', () => {
      expect(safeReturnTo('/\\evil.com')).toBe('/');
    });

    it('\\\\ 시작 (백슬래시 두 개)', () => {
      expect(safeReturnTo('\\\\evil.com')).toBe('/');
    });

    it('백슬래시 한 개로 시작', () => {
      expect(safeReturnTo('\\evil')).toBe('/');
    });
  });

  describe('인코딩 우회를 막는다', () => {
    it('인코딩된 //evil', () => {
      expect(safeReturnTo('/%2F%2Fevil.com')).toBe('/');
    });

    it('인코딩된 백슬래시', () => {
      expect(safeReturnTo('/%5Cevil.com')).toBe('/');
    });
  });

  describe('제어문자 / 비정상 입력', () => {
    it('NUL 문자 포함', () => {
      expect(safeReturnTo('/feed\x00/x')).toBe('/');
    });

    it('탭 문자 포함', () => {
      expect(safeReturnTo('/fe\ted')).toBe('/');
    });

    it('개행 문자 포함', () => {
      expect(safeReturnTo('/feed\nLocation: evil')).toBe('/');
    });

    it('루트 슬래시로 시작하지 않으면 거부', () => {
      expect(safeReturnTo('feed')).toBe('/');
    });

    it('상대 경로 표기', () => {
      expect(safeReturnTo('./feed')).toBe('/');
    });
  });

  describe('fallback 옵션', () => {
    it('잘못된 입력 시 fallback 사용', () => {
      expect(safeReturnTo('https://evil.com', { fallback: '/sign-in' })).toBe(
        '/sign-in'
      );
    });

    it('빈 입력 시 fallback 사용', () => {
      expect(safeReturnTo(null, { fallback: '/home' })).toBe('/home');
    });

    it('fallback 미지정 시 기본 / 사용', () => {
      expect(safeReturnTo(null)).toBe('/');
    });
  });
});
