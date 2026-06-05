import { TAG_KEYWORDS } from '../constants/tagKeywords';

const MAX_SUGGESTIONS = 5;

/**
 * 제목과 스토리 본문을 훑어 TAG_KEYWORDS 사전에 매칭되는
 * 추천 태그를 최대 MAX_SUGGESTIONS개까지 반환한다.
 */
export function generateTagSuggestions(title: string, story: string): string[] {
  const text = `${title} ${story}`.toLowerCase();
  const suggestions: string[] = [];

  for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
    for (const keyword of keywords) {
      if (text.includes(keyword.toLowerCase())) {
        if (!suggestions.includes(tag)) {
          suggestions.push(tag);
        }
        break;
      }
    }
  }

  return suggestions.slice(0, MAX_SUGGESTIONS);
}
