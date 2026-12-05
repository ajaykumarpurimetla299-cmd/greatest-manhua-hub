
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getPublishedComics } from "@/lib/catalog/comics";
import { createClient } from "@/lib/supabase/server";
import { checkContentPermission } from "@/lib/providers/permissions";

export const instant = false;

const languageFlags: Record<string, string> = {
  en: "🇬🇧",
  id: "🇮🇩",
  ja: "🇯🇵",
  ko: "🇰🇷",
  es: "🇪🇸",
  fr: "🇫🇷",
  de: "🇩🇪",
  pt: "🇵🇹",
  zh: "🇨🇳",
};

export default async function ComicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;

  const comics = await getPublishedComics();
  const comic = comics.find((item) => item.slug === slug);

  if (!comic) notFound();

  const isFirstParty = comic.contentSource === "first_party";

  // Verify permission to display comic metadata.
  if (!isFirstParty) {
    const canDisplayMetadata = await checkContentPermission({
      comicId: String(comic.id),
      resource: "metadata",
    }).catch(() => false);

    if (!canDisplayMetadata) notFound();
  }

  const supabase = await createClient();

  const { data: languageData, error: languageError } =
    await supabase
      .from("comic_languages")
      .select(`
        id,
        language_code,
        language_name,
        chapters (
          id,
          chapter_number,
          title,
          is_published
        )
      `)
      .eq("comic_id", comic.id)
      .eq("is_published", true)
      .eq("chapters.is_published", true)
      .order("language_name");

  if (languageError) {
    console.error(
      "Failed to load comic languages:",
      languageError.message
    );
  }

  // Only include language editions that have chapter-display permission.
  const authorizedLanguages = await Promise.all(
    (languageData ?? []).map(async (language: any) => {
      if (isFirstParty) return language;

      const allowed = await checkContentPermission({
        comicId: String(comic.id),
        resource: "chapters",
        languageId: language.id,
      }).catch(() => false);

      return allowed ? language : null;
    })
  );

  const languages = authorizedLanguages
    .filter(Boolean)
    .map((language: any) => {
      const chapters = (language.chapters ?? [])
        .filter((chapter: any) => chapter.is_published === true)
        .map((chapter: any) => ({
          id: chapter.id,
          number: Number(chapter.chapter_number),
          title: chapter.title || `Chapter ${chapter.chapter_number}`,
        }))
        .sort((a: any, b: any) => a.number - b.number);

      return {
        id: language.id,
        code: language.language_code,
        name: language.language_name,
        flag: languageFlags[language.language_code] ?? "🌐",
        chapters,
        chapterCount: chapters.length,
      };
    });

  const totalPublishedChapters = languages.reduce(
    (total, language) => total + language.chapterCount,
    0
  );

  return (
    <main className="detail-page">
      <div className="detail-breadcrumb">
        <Link href="/">Home</Link> / {comic.title}
      </div>

      <section className="detail-hero">
        <div className={`detail-cover ${comic.coverClass}`}>
          <div className="detail-cover-decoration">✦</div>
          <h2>{comic.title}</h2>
          <small>GREATEST MANHUA HUB</small>
        </div>

        <div className="detail-info">
          <span className="eyebrow">COMIC DETAILS</span>
          <h1>{comic.title}</h1>

          <p className="detail-genres">
            {comic.genre.join(" · ")}
          </p>

          <div className="detail-meta">
            <div>
              <span>Author</span>
              <strong>{comic.author}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong className="detail-status">{comic.status}</strong>
            </div>

            <div>
              <span>Published Chapters</span>
              <strong>{totalPublishedChapters}</strong>
            </div>
          </div>

          <h3>Synopsis</h3>
          <p className="detail-description">
            {comic.description}
          </p>
        </div>
      </section>

      <section className="language-section">
        <div className="language-heading">
          <div>
            <span className="eyebrow">CHOOSE YOUR LANGUAGE</span>
            <h2>Available Languages</h2>
            <p>
              Select a language to explore its available chapters.
            </p>
          </div>

          <span className="language-total">
            {languages.length}{" "}
            {languages.length === 1 ? "Language" : "Languages"}
          </span>
        </div>

        {languages.length > 0 ? (
          <div className="language-grid">
            {languages.map((language: any) => (
              <div className="language-card" key={language.id}>
                <div className="language-card-info">
                  <span className="language-flag">
                    {language.flag}
                  </span>

                  <div>
                    <h3>{language.name}</h3>
                    <p>
                      {language.chapterCount}{" "}
                      {language.chapterCount === 1
                        ? "chapter"
                        : "chapters"}
                    </p>
                  </div>
                </div>

                <Link
                  href={`#language-${language.code}`}
                  className="language-read-button"
                >
                  View Chapters →
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">
            No published language editions are available yet.
          </p>
        )}
      </section>

      <section className="chapter-section" id="chapters">
        <div className="chapter-heading">
          <div>
            <span className="eyebrow">START YOUR JOURNEY</span>
            <h2>Chapters by Language</h2>
          </div>

          <span>{totalPublishedChapters} published chapters</span>
        </div>

        {languages.map((language: any) => (
          <details
            className="language-chapter-group"
            id={`language-${language.code}`}
            key={language.id}
          >
            <summary className="language-chapter-summary">
              <span>
                {language.flag} {language.name}
              </span>

              <span>
                {language.chapterCount} chapters
              </span>
            </summary>

            {language.chapters.length > 0 ? (
              <div className="language-chapter-list">
                {language.chapters.map((chapter: any) => (
                  <Link
                    key={chapter.id}
                    href={`/read/${comic.slug}/${language.code}/${chapter.number}`}
                    className="language-chapter-item"
                  >
                    <span>
                      Chapter {chapter.number} — {chapter.title}
                    </span>

                    <span>Read →</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="empty-state">
                No published chapters are available in this language yet.
              </p>
            )}
          </details>
        ))}
      </section>
    </main>
  );
}
