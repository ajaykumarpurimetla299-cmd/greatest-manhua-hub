
export type ContentSource = "first_party" | "licensed" | "creator";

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
  latestUpdated: string;
  contentSource: ContentSource;
};

export type Chapter = {
  number: number;
  title: string;
  updatedAt: string;
};
