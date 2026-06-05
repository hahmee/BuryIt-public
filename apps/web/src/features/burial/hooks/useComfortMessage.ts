'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface UseComfortMessageOptions {
  title: string;
  story: string;
  hashtags: string[];
  enabled?: boolean;
  typingDelay?: number; // ms per character
  onComplete?: (message: string) => void; // 스트리밍 완료 시 콜백
}

export function useComfortMessage({
  title,
  story,
  hashtags,
  enabled = true,
  typingDelay = 20, // 기본 20ms per character
  onComplete
}: UseComfortMessageOptions) {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasStarted = useRef(false);

  const fetchComfortMessage = useCallback(async () => {
    if (!title || !story) return;

    setIsLoading(true);
    setIsTyping(true);
    setError(null);
    setMessage('');

    try {
      const response = await fetch('/api/ai/comfort', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, story, hashtags })
      });

      if (!response.ok) {
        throw new Error('Failed to get comfort message');
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let fullText = '';

      // 먼저 전체 텍스트 수집
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value);
      }

      setIsLoading(false);

      // 타이핑 효과로 한 글자씩 표시
      for (let i = 0; i <= fullText.length; i++) {
        setMessage(fullText.slice(0, i));
        await new Promise((resolve) => setTimeout(resolve, typingDelay));
      }

      setIsTyping(false);

      // 완료 콜백 호출
      if (onComplete && fullText) {
        onComplete(fullText);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setIsLoading(false);
      setIsTyping(false);
    }
  }, [title, story, hashtags, typingDelay, onComplete]);

  useEffect(() => {
    if (enabled && title && story && !hasStarted.current) {
      hasStarted.current = true;
      fetchComfortMessage();
    }
  }, [enabled, title, story, fetchComfortMessage]);

  return {
    message,
    isLoading,
    isStreaming: isTyping && message.length > 0,
    error
  };
}
