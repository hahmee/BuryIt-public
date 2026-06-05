export type TabType = 'hot' | 'trending' | 'location' | 'category';

export interface Tab {
  id: TabType;
  label: string;
}

export interface HashtagItem {
  tag: string;
  count: number;
}

export interface TrendingTombstone {
  id: string;
  title: string;
  story: string;
  anonymousName: string;
  burialStyle: string;
  respectCount: number;
  hashtags: string[];
  createdAt: string;
}
