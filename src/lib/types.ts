
export interface Excuse {
  id: string;
  excuse: string;
  situation: string;
  tone: string;
  category: string;
  length: string;
  createdAt: string; // ISO string
  isFavorite?: boolean; // This will be determined by checking against user's favorites
  imageUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
  userId?: string;
  imageStyle?: string;
}
