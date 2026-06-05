export interface BurialFormData {
  title: string;
  deathDate: Date | null;
  story: string;
  hashtags: string[];
  anonymousName: string;
}

export type BurialStep =
  | 'title'
  | 'date'
  | 'story'
  | 'tags'
  | 'nickname'
  | 'preview';
