
export interface Excuse {
  id: string;
  excuse: string;
  situation: string;
  tone: string;
  category: string;
  length: string;
  createdAt: string; // ISO string
  isFavorite: boolean;
  imageUrl?: string;
  audioUrl?: string;
}
