export interface Excuse {
  id: string;
  excuse: string;
  situation: string;
  tone: string;
  category: string;
  length: string;
  randomize: boolean;
  createdAt: string; // ISO string
  isFavorite: boolean;
}
