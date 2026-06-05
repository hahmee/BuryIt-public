import * as React from 'react';

/**
 * A custom hook that converts a callback function to a stable ref-based callback.
 *
 * This hook is useful for avoiding unnecessary re-renders when passing callbacks as props,
 * or preventing effects from re-executing when callbacks are listed as dependencies.
 * The returned callback maintains a stable reference across renders while always invoking
 * the latest version of the provided callback.
 *
 * @template T - The function signature type that extends a function accepting any arguments
 *
 * @param {T | undefined} callback - The callback function to convert to a ref. Can be undefined.
 *
 * @returns {T} A memoized callback function with a stable reference that internally calls
 * the latest version of the provided callback
 *
 * @example
 * ```tsx
 * function MyComponent({ onEvent }: { onEvent: (value: string) => void }) {
 *   // Without useCallbackRef, passing onEvent to child would cause re-renders
 *   // whenever parent re-renders and onEvent reference changes
 *   const stableOnEvent = useCallbackRef(onEvent);
 *
 *   return <ChildComponent onEvent={stableOnEvent} />;
 * }
 * ```
 *
 * @example
 * ```tsx
 * function useCustomEffect(callback: () => void) {
 *   // Without useCallbackRef, the effect would re-run whenever callback reference changes
 *   const stableCallback = useCallbackRef(callback);
 *
 *   useEffect(() => {
 *     stableCallback();
 *   }, [stableCallback]); // stableCallback has a stable reference
 * }
 * ```
 *
 * @remarks
 * This implementation uses a ref to store the latest callback and returns a memoized
 * wrapper function that never changes identity. The ref is updated in an effect to
 * ensure it always points to the most recent callback version.
 *
 * @see https://github.com/radix-ui/primitives/blob/main/packages/react/use-callback-ref/src/useCallbackRef.tsx
 * @see https://github.com/facebook/react/issues/19240 - Related React issue about callback refs
 */
function useCallbackRef<T extends (...args: never[]) => unknown>(
  callback: T | undefined
): T {
  const callbackRef = React.useRef(callback);

  React.useEffect(() => {
    callbackRef.current = callback;
  });

  // https://github.com/facebook/react/issues/19240
  return React.useMemo(
    () => ((...args) => callbackRef.current?.(...args)) as T,
    []
  );
}

export { useCallbackRef };
