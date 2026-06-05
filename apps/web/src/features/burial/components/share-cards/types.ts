import type { BurialStyleId } from '../../types/burial-styles';

export interface BurialData {
  id: string;
  burialStyle?: BurialStyleId;
  title: string;
  birthDate?: string;
  deathDate: string;
  story: string;
  anonymousName: string;
  hashtags: string[];
  location?: {
    name: string;
    lat: number;
    lng: number;
  };
  imageUrl?: string;
  respectCount?: number;
  commentCount?: number;
  category?: string;
  // AI 생성 데이터
  aiComfortMessage?: string;
  similarCountSnapshot?: number;
}

export interface ShareCardProps {
  data: BurialData;
  dateDisplay: string;
}

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
