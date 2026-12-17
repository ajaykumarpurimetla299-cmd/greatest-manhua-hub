
export type ContentSource =
  | "first_party"
  | "licensed"
  | "creator"
  | "metadata_only";

export type Comic = {
  id: string | number;
  slug: string;
  title: string;
  genre: string[];
  author: string;
  status: "Ongoing" | "Completed" | "Hiatus";
  description: string;
  chapters: number;
  coverClass: string;
  coverUrl?: string | null;
  latestUpdated: string;
  contentSource: ContentSource;
  mangadexId?: string | null;
};

export type Chapter = {
  number: number;
  title: string;
  updatedAt: string;
};
