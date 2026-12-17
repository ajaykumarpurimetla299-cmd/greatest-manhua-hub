
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type Release = {
  id: string;
  chapter_number: number;
  title: string | null;
  published_at: string | null;
  comic: {
    slug: string;
    title: string;
    content_source: string;
  };
  language: {
    language_code: string;
    language_name: string;
  };
};

export default async function LatestPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("chapters")
    .select(`
      id,
      chapter_number,
      title,
      published_at,
      comic:comics!chapters_comic_id_fkey!inner (
        slug,
        title,
        content_source,
        is_published
      ),
      language:comic_languages!chapters_comic_language_id_fkey!inner (
        language_code,
        language_name,
        is_published
      )
    `)
    .eq("is_published", true)
    .eq("comic.is_published", true)
    .eq("language.is_published", true)
    .not("published_at", "is", null)
    .order("published_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Latest chapter releases query failed:", error.message);
    throw new Error("Unable to load the latest chapter releases.");
  }

  const releases = (data ?? []) as unknown as Release[];

  return (
    <main className="catalog-section latest-page">
      <div className="eyebrow">FRESH FROM THE LIBRARY</div>

      <h1>Latest Updates</h1>

      <p className="muted-text">
        Recently published chapters from our available language editions.
      </p>

      {releases.length === 0 ? (
        <p className="empty-state">
          No published chapter updates are available yet.
        </p>
      ) : (
        <div className="release-list">
          {releases.map((release) => {
            const chapterNumber = Number(release.chapter_number);

            const publishedDate = release.published_at
              ? new Date(release.published_at).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "Date unavailable";

            return (
              <article className="release-card" key={release.id}>
                <div className="release-info">
                  <Link
                    className="release-comic-title"
                    href={`/manhua/${release.comic.slug}`}
                  >
                    {release.comic.title}
                  </Link>

                  <div className="release-meta">
                    <span>
                      {release.title || `Chapter ${chapterNumber}`}
                    </span>

                    <span>{release.language.language_name}</span>

                    <span>{publishedDate}</span>
                  </div>
                </div>

                <Link
                  className="release-read-button"
                  href={`/read/${release.comic.slug}/${release.language.language_code}/${chapterNumber}`}
                >
                  Read chapter →
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
