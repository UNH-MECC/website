export const INITIAL_INLINE_COUNT = 2;
export const UPDATES_CHUNK_SIZE = 12;

export type UpdateMeshVariant = 'ocean' | 'sunset' | 'orchid' | 'lagoon';

export interface UpdateArticleImage {
  src?: string;
  alt: string;
  caption?: string;
  mesh?: UpdateMeshVariant;
}

export interface UpdateArticle {
  id: string;
  title: string;
  date: string;
  isoDate: string;
  author: string;
  images: UpdateArticleImage[];
  mesh?: UpdateMeshVariant;
  paragraphs: string[];
}

export interface UpdatesChunkResponse {
  page: number;
  hasMore: boolean;
  articles: UpdateArticle[];
}
