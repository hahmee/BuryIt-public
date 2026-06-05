// ========================================
// AI 위로 메시지 API (BFF → Groq LLM 스트리밍)
//
// 흐름: useComfortMessage → POST /api/ai/comfort → Groq API → 스트리밍 응답
// 1. 해시태그로 카테고리 감지 (fails, cringe, relationships 등)
// 2. 카테고리별 톤 가이드를 프롬프트에 주입
// 3. Groq API (llama-3.3-70b) 스트리밍 호출
// 4. SSE 청크를 plain text 스트림으로 변환해서 클라이언트에 전달
// ========================================

import { NextRequest } from 'next/server';

export const runtime = 'edge';

// 해시태그 기반 카테고리 감지
function detectCategory(hashtags: string[]): string {
  const tagStr = hashtags.join(' ').toLowerCase();

  if (
    tagStr.includes('relationship') ||
    tagStr.includes('breakup') ||
    tagStr.includes('ex') ||
    tagStr.includes('love') ||
    tagStr.includes('이별')
  ) {
    return 'relationships';
  }
  if (
    tagStr.includes('fail') ||
    tagStr.includes('diet') ||
    tagStr.includes('gym') ||
    tagStr.includes('interview') ||
    tagStr.includes('실패') ||
    tagStr.includes('다이어트')
  ) {
    return 'fails';
  }
  if (
    tagStr.includes('cringe') ||
    tagStr.includes('embarrass') ||
    tagStr.includes('drunk') ||
    tagStr.includes('흑역사')
  ) {
    return 'cringe';
  }
  if (
    tagStr.includes('regret') ||
    tagStr.includes('후회') ||
    tagStr.includes('should')
  ) {
    return 'regrets';
  }
  if (
    tagStr.includes('secret') ||
    tagStr.includes('confess') ||
    tagStr.includes('비밀') ||
    tagStr.includes('고백')
  ) {
    return 'secrets';
  }
  if (
    tagStr.includes('dream') ||
    tagStr.includes('goal') ||
    tagStr.includes('꿈') ||
    tagStr.includes('포기')
  ) {
    return 'dreams';
  }
  if (
    tagStr.includes('old me') ||
    tagStr.includes('past') ||
    tagStr.includes('growth') ||
    tagStr.includes('변화')
  ) {
    return 'oldme';
  }
  if (
    tagStr.includes('loss') ||
    tagStr.includes('grief') ||
    tagStr.includes('memorial') ||
    tagStr.includes('상실')
  ) {
    return 'loss';
  }

  return 'general';
}

// 카테고리별 톤 가이드
const toneGuides: Record<string, string> = {
  relationships:
    'Be warm and empathetic. Acknowledge the pain of relationships ending. Offer comfort without toxic positivity.',
  fails:
    'Be relatable and add light humor. Use "we all fail" energy. Make them feel less alone, not judged.',
  cringe:
    'Be playful and laugh WITH them. Everyone has cringy moments. Make it feel like bonding over shared embarrassment.',
  regrets:
    'Be reflective and wise. Validate their feelings while gently suggesting growth. No toxic positivity.',
  secrets:
    'Emphasize liberation and relief. "You are not alone" energy. Celebrate their courage to share.',
  dreams:
    'Be encouraging but not cheesy. Reframe letting go as redirection, not failure. Support their growth.',
  oldme:
    'Celebrate their transformation. Honor the past self while acknowledging growth. Be proud, not dismissive.',
  loss: 'Be gentle and reverent. Acknowledge grief. No silver linings or "everything happens for a reason".',
  general:
    'Be warm, relatable, and genuine. Balance humor with empathy based on the story tone.'
};

export async function POST(req: NextRequest) {
  try {
    const { title, story, hashtags = [] } = await req.json();

    if (!title || !story) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'Groq API key not configured' }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // 해시태그 → 카테고리 → 톤 가이드 결정
    const category = detectCategory(hashtags);
    const toneGuide = toneGuides[category] || toneGuides.general;

    // Groq API 호출 (OpenAI 호환 형식, 스트리밍)
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          stream: true,
          messages: [
            {
              role: 'system',
              content: `You are a compassionate AI that provides comfort messages for people who are "burying" their failures, regrets, embarrassing moments, or things they want to let go.

TONE GUIDE for this message: ${toneGuide}

RULES:
- Write in the same language as the user's story (Korean if Korean, English if English)
- Keep it SHORT (2-3 sentences max, under 100 words)
- Be genuine, not generic
- Reference something specific from their story to show you "heard" them
- End with a sense of release or moving forward
- NO emojis
- NO quotes or inspirational cliches
- NO "I understand" or "I'm sorry" openers`
            },
            {
              role: 'user',
              content: `Someone just buried this:

Title: "${title}"
Story: "${story}"
Tags: ${hashtags.join(', ')}

Write a short, genuine comfort message for them.`
            }
          ]
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Groq API error:', response.status, errorData);
      return new Response(
        JSON.stringify({
          error: 'Failed to generate message',
          details: errorData?.error?.message || `Status: ${response.status}`
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Groq의 SSE 응답을 plain text 스트림으로 변환
    // SSE: "data: {"choices":[{"delta":{"content":"안"}}]}" → plain text: "안"
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk
              .split('\n')
              .filter((line) => line.trim() !== '');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') continue;

                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.choices?.[0]?.delta?.content;
                  if (content) {
                    controller.enqueue(encoder.encode(content));
                  }
                } catch {
                  // JSON 파싱 실패 무시
                }
              }
            }
          }
        } finally {
          reader.releaseLock();
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive'
      }
    });
  } catch (error) {
    console.error('AI comfort message error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate message' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
