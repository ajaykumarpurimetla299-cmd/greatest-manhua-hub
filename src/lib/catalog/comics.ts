
import { createClient } from "@/lib/supabase/server";
import type { Comic } from "@/types/comic";

const coverClasses = [
  "cover-one",
  "cover-two",
  "cover-three",
  "cover-four",
  "cover-five",
  "cover-six",
  "cover-seven",
  "cover-eight",
];

export async function getPublishedComics(): Promise<Comic[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("comics")
    .select(`
      id,
      title,
      slug,
      description,
      cover_url,
      author,
      status,
      content_source,
      mangadex_id,
      created_at,
      comic_genres (
        genres (
          name
        )
      ),
      chapters(count)
    `)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load comics:", error.message);
    throw new Error("Unable to load the comic catalog.");
  }

  return (data ?? []).map((comic: any, index: number) => ({
    id: comic.id,
    slug: comic.slug,
    title: comic.title,
    genre: (comic.comic_genres ?? [])
      .map((item: any) => item.genres?.name)
      .filter(Boolean),
    author: comic.author || "Unknown",
    status:
      comic.status === "completed"
        ? "Completed"
        : comic.status === "hiatus"
          ? "Hiatus"
          : "Ongoing",
    description: comic.description || "",
    chapters: comic.chapters?.[0]?.count ?? 0,
    coverClass: coverClasses[index % coverClasses.length],
    coverUrl: comic.cover_url || null,
    latestUpdated: comic.created_at
      ? new Date(comic.created_at).toLocaleDateString("en-IN")
      : "Recently added",
    contentSource: comic.content_source,
    mangadexId: comic.mangadex_id || null,
  }));
}
