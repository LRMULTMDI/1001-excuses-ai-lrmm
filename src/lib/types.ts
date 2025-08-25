export interface Excuse {
  id: string;
  excuse: string;
  situation: string;
  tone: string;
  category: string;
  length: string;
  randomize: boolean; // This field is no longer actively used for generation logic but is kept for data structure compatibility.
  createdAt: string; // ISO string
  isFavorite: boolean;
}
