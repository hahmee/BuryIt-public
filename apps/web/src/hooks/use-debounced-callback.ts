import * as React from 'react';

import { useCallbackRef } from '@/hooks/use-callback-ref';

/**
 * A custom hook that creates a debounced version of a callback function.
 *
 * This hook delays invoking the provided callback until after the specified delay
 * has elapsed since the last time the debounced function was invoked. This is useful
 * for optimizing performance by reducing the frequency of expensive operations like
 * API calls, search queries, or DOM updates.
 *
 * The debounced callback will automatically cancel any pending execution when the
 * component unmounts, preventing memory leaks and unwanted side effects.
 *
 * @template T - The function signature type that extends a function accepting any arguments
 *
 * @param {T} callback - The function to debounce. This function will be called after
 * the delay period has elapsed without any new invocations.
 * @param {number} delay - The number of milliseconds to delay execution. Each new
 * invocation resets this timer.
 *
 * @returns {(...args: Parameters<T>) => void} A debounced version of the callback
 * function that accepts the same arguments as the original callback
 *
 * @example
 * ```tsx
 * function SearchInput() {
 *   const [query, setQuery] = useState('');
 *
 *   const performSearch = (searchTerm: string) => {
 *     // Expensive API call
 *     fetch(`/api/search?q=${searchTerm}`).then(...);
 *   };
 *
 *   // Only call the API 500ms after the user stops typing
 *   const debouncedSearch = useDebouncedCallback(performSearch, 500);
 *
 *   const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
 *     const value = e.target.value;
 *     setQuery(value);
 *     debouncedSearch(value); // Will only execute after 500ms of inactivity
 *   };
 *
 *   return <input value={query} onChange={handleChange} />;
 * }
 * ```
 *
 * @example
 * ```tsx
 * function AutoSaveEditor() {
 *   const [content, setContent] = useState('');
 *
 *   const saveContent = async (text: string) => {
 *     await fetch('/api/save', {
 *       method: 'POST',
 *       body: JSON.stringify({ content: text })
 *     });
 *   };
 *
 *   // Auto-save 1 second after the user stops typing
 *   const debouncedSave = useDebouncedCallback(saveContent, 1000);
 *
 *   const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
 *     const value = e.target.value;
 *     setContent(value);
 *     debouncedSave(value);
 *   };
 *
 *   return <textarea value={content} onChange={handleChange} />;
 * }
 * ```
 *
 * @remarks
 * This hook uses `useCallbackRef` internally to ensure that the debounced function
 * always calls the latest version of the callback, even if the callback reference
 * changes between renders.
 *
 * The debounce timer is automatically cleared when the component unmounts, preventing
 * any pending callbacks from executing after unmount.
 *
 * If you need to cancel a pending debounced call manually or execute it immediately,
 * consider using a more advanced debounce library like lodash's debounce function
 * which provides `cancel()` and `flush()` methods.
 */
export function useDebouncedCallback<T extends (...args: never[]) => unknown>(
  callback: T,
  delay: number
) {
  const handleCallback = useCallbackRef(callback);
  const debounceTimerRef = React.useRef(0);
  React.useEffect(
    () => () => window.clearTimeout(debounceTimerRef.current),
    []
  );

  const setValue = React.useCallback(
    (...args: Parameters<T>) => {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = window.setTimeout(
        () => handleCallback(...args),
        delay
      );
    },
    [handleCallback, delay]
  );

  return setValue;
}
