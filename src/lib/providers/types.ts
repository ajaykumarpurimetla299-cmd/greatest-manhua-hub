
export type ProviderKind =
  | "publisher_api"
  | "creator"
  | "licensed_catalog"
  | "manual_upload"
  | "other";

export type ProviderComic = {
  externalId: string;
  title: string;
  description?: string;
  coverUrl?: string;
  author?: string;
  artist?: string;
  status?: "Ongoing" | "Completed" | "Hiatus";
  releaseYear?: number;
};

export type ProviderChapter = {
  externalId: string;
  chapterNumber: number;
  title?: string;
  publishedAt?: string;
};

export type ProviderChapterPage = {
  pageNumber: number;
  imageUrl: string;
};

export type ProviderAdapter = {
  key: string;
  displayName: string;
  kind: ProviderKind;

  listComics?: () => Promise<ProviderComic[]>;

  listChapters?: (
    externalComicId: string
  ) => Promise<ProviderChapter[]>;

  getChapterPages?: (
    externalChapterId: string
  ) => Promise<ProviderChapterPage[]>;
};
