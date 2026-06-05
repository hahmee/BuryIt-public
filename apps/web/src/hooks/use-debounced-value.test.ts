import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  expectTypeOf
} from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useDebouncedValue } from './use-debounced-value';

describe('useDebouncedValue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('초기 렌더 시 입력값을 즉시 반환한다', () => {
    const { result } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      {
        initialProps: { value: 'initial' }
      }
    );

    expect(result.current).toBe('initial');
  });

  it('value 가 바뀌면 delayMs 만큼 기다린 뒤 새 값을 반환한다', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      {
        initialProps: { value: 'first' }
      }
    );

    rerender({ value: 'second' });
    expect(result.current).toBe('first');

    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe('first');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe('second');
  });

  it('delayMs 안에 value 가 또 바뀌면 이전 타이머는 취소되고 새 타이머가 시작된다', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      {
        initialProps: { value: 'a' }
      }
    );

    rerender({ value: 'b' });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBe('a');

    rerender({ value: 'c' });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBe('a');

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe('c');
  });

  it('delayMs 미지정 시 기본 300ms 적용한다', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value),
      {
        initialProps: { value: 0 }
      }
    );

    rerender({ value: 1 });
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(1);
  });

  it('unmount 시 pending 타이머가 정리된다 (메모리 누수 방지)', () => {
    const { rerender, unmount } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      {
        initialProps: { value: 'x' }
      }
    );

    rerender({ value: 'y' });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('숫자·객체·배열 등 제네릭 타입을 그대로 보존한다 (타입 검증)', () => {
    const { result: numberResult } = renderHook(() =>
      useDebouncedValue(42, 100)
    );
    expectTypeOf(numberResult.current).toEqualTypeOf<number>();
    expect(numberResult.current).toBe(42);

    const objectValue = { lat: 37.5, lng: 127 };
    const { result: objectResult } = renderHook(() =>
      useDebouncedValue(objectValue, 100)
    );
    expectTypeOf(objectResult.current).toEqualTypeOf<{
      lat: number;
      lng: number;
    }>();
    expect(objectResult.current).toBe(objectValue);

    const arrayValue: readonly [number, number, number, number] = [1, 2, 3, 4];
    const { result: arrayResult } = renderHook(() =>
      useDebouncedValue(arrayValue, 100)
    );
    expectTypeOf(arrayResult.current).toEqualTypeOf<
      readonly [number, number, number, number]
    >();
    expect(arrayResult.current).toBe(arrayValue);
  });
});
