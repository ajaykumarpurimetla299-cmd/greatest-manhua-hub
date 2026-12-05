
import type { Comic, Chapter } from "@/types/comic";

export const comics: Comic[] = [
  { id: 1, slug: "the-reborn-emperor", title: "The Reborn Emperor", genre: ["Action", "Fantasy"], author: "Demo Studio", status: "Ongoing", description: "A legendary emperor returns to a world that betrayed him. Armed with ancient knowledge and an unbreakable will, he begins his journey to reclaim everything.", chapters: 128, coverClass: "cover-one", latestUpdated: "Today", contentSource: "first_party" },
  { id: 2, slug: "shadow-monarch", title: "Shadow Monarch", genre: ["Fantasy", "Action"], author: "Demo Studio", status: "Ongoing", description: "A mysterious power awakens within an ordinary soul, changing the fate of an entire kingdom.", chapters: 96, coverClass: "cover-two", latestUpdated: "Yesterday", contentSource: "first_party" },
  { id: 3, slug: "eternal-sword", title: "Eternal Sword", genre: ["Adventure", "Action"], author: "Demo Studio", status: "Ongoing", description: "A young warrior discovers an ancient sword and embarks on a journey through a dangerous world.", chapters: 215, coverClass: "cover-three", latestUpdated: "2 days ago", contentSource: "first_party" },
  { id: 4, slug: "the-divine-architect", title: "The Divine Architect", genre: ["Fantasy", "Magic"], author: "Demo Studio", status: "Ongoing", description: "A gifted architect discovers the power to reshape reality itself.", chapters: 74, coverClass: "cover-four", latestUpdated: "Today", contentSource: "first_party" },
  { id: 5, slug: "return-of-the-legend", title: "Return of the Legend", genre: ["Action", "Fantasy"], author: "Demo Studio", status: "Ongoing", description: "A forgotten legend returns to settle old scores and rewrite history.", chapters: 182, coverClass: "cover-five", latestUpdated: "3 days ago", contentSource: "first_party" },
  { id: 6, slug: "love-beyond-time", title: "Love Beyond Time", genre: ["Romance", "Fantasy"], author: "Demo Studio", status: "Ongoing", description: "Two souls separated by time discover that destiny has other plans.", chapters: 52, coverClass: "cover-six", latestUpdated: "Yesterday", contentSource: "first_party" },
  { id: 7, slug: "the-last-mage", title: "The Last Mage", genre: ["Magic", "Fantasy"], author: "Demo Studio", status: "Ongoing", description: "The last surviving mage must protect the secrets of an ancient magical civilization.", chapters: 109, coverClass: "cover-seven", latestUpdated: "4 days ago", contentSource: "first_party" },
  { id: 8, slug: "kingdom-of-ash", title: "Kingdom of Ash", genre: ["Adventure", "Fantasy"], author: "Demo Studio", status: "Ongoing", description: "From the ashes of a fallen kingdom, a new ruler rises.", chapters: 67, coverClass: "cover-eight", latestUpdated: "Today", contentSource: "first_party" },
];

export const genres = ["Action", "Adventure", "Fantasy", "Magic", "Romance"];

export function getComic(slug: string) {
  return comics.find((comic) => comic.slug === slug);
}

export function getChapters(comic: { chapters: number }): Chapter[] {
  return Array.from({ length: comic.chapters }, (_, index) => {
    const number = comic.chapters - index;
    return { number, title: `Chapter ${number}`, updatedAt: "Demo chapter" };
  });
}
