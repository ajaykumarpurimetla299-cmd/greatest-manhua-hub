
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getPublishedComics } from "@/lib/catalog/comics";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { checkContentPermission } from "@/lib/providers/permissions";
import Reader from "@/components/reader/Reader";

export const instant = false;

function getChapterObjectPath(imageUrl: string): string {
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!configuredUrl) {
    throw new Error("Supabase URL is not configured.");
  }

  let url: URL;

  try {
    url = new URL(imageUrl);
  } catch {
    throw new Error("Invalid chapter image URL.");
  }

  const expectedOrigin = new URL(configuredUrl).origin;

  if (url.origin !== expectedOrigin) {
    throw new Error("Unexpected chapter image host.");
  }

  const prefix = "/storage/v1/object/public/chapter-pages/";

  if (!url.pathname.startsWith(prefix)) {
    throw new Error("Invalid chapter image URL.");
  }

  let objectPath: string;

  try {
    objectPath = decodeURIComponent(
      url.pathname.slice(prefix.length)
    );
  } catch {
    throw new Error("Invalid chapter image path.");
  }

  const segments = objectPath.split("/");

  if (
    !objectPath ||
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        segment.includes("\\") ||
        /[\u0000-\u001F\u007F]/.test(segment)
    )
  ) {
    throw new Error("Invalid chapter image path.");
  }

  return objectPath;
}

export default async function ReadPage({
  params,
}: {
  params: Promise<{
    slug: string;
    language: string;
    chapter: string;
  }>;
}) {
  await connection();

  const {
    slug,
    language,
    chapter: chapterText,
  } = await params;

  const chapterNumber = Number(chapterText);

  if (
    !Number.isSafeInteger(chapterNumber) ||
    chapterNumber < 1
  ) {
    notFound();
  }

  const comics = await getPublishedComics();
  const comic = comics.find((item) => item.slug === slug);

  if (!comic) notFound();

  const supabase = await createClient();

  // Find the requested published language edition.
  const { data: languageEdition, error: languageError } =
    await supabase
      .from("comic_languages")
      .select("id, language_code, language_name")
      .eq("comic_id", comic.id)
      .eq("language_code", language)
      .eq("is_published", true)
      .maybeSingle();

  if (languageError) {
    console.error("Language lookup failed:", languageError.message);
  }

  if (!languageEdition) notFound();

  // Find the requested published chapter.
  const { data: chapterData, error: chapterError } =
    await supabase
      .from("chapters")
      .select("id, chapter_number, title")
      .eq("comic_language_id", languageEdition.id)
      .eq("chapter_number", chapterNumber)
      .eq("is_published", true)
      .maybeSingle();

  if (chapterError) {
    console.error("Chapter lookup failed:", chapterError.message);
  }

  if (!chapterData) notFound();

  const isFirstParty = comic.contentSource === "first_party";

  // Verify chapter and image permissions for provider-managed content.
  if (!isFirstParty) {
    const [canDisplayChapter, canDisplayImages] = await Promise.all([
      checkContentPermission({
        comicId: String(comic.id),
        resource: "chapters",
        languageId: languageEdition.id,
        chapterId: chapterData.id,
      }).catch(() => false),

      checkContentPermission({
        comicId: String(comic.id),
        resource: "images",
        languageId: languageEdition.id,
        chapterId: chapterData.id,
      }).catch(() => false),
    ]);

    if (!canDisplayChapter || !canDisplayImages) {
      notFound();
    }
  }

  // Retrieve chapter page records after permission verification.
  const { data: pageData, error: pageError } = await supabase
    .from("chapter_pages")
    .select("page_number, image_url")
    .eq("chapter_id", chapterData.id)
    .order("page_number", { ascending: true });

  if (pageError) {
    console.error("Chapter pages lookup failed:", pageError.message);
    throw new Error("Unable to load chapter pages.");
  }

  // Find published chapters for navigation.
  const { data: chapterList, error: chapterListError } =
    await supabase
      .from("chapters")
      .select("id, chapter_number")
      .eq("comic_language_id", languageEdition.id)
      .eq("is_published", true)
      .order("chapter_number", { ascending: true });

  if (chapterListError) {
    console.error(
      "Chapter navigation lookup failed:",
      chapterListError.message
    );
  }

  // Filter navigation to chapters the provider permits us to display.
  const authorizedChapterList = isFirstParty
    ? chapterList ?? []
    : await Promise.all(
        (chapterList ?? []).map(async (item) => {
          const allowed = await checkContentPermission({
            comicId: String(comic.id),
            resource: "chapters",
            languageId: languageEdition.id,
            chapterId: item.id,
          }).catch(() => false);

          return allowed ? item : null;
        })
      ).then((items) =>
        items.filter(
          (item): item is NonNullable<typeof chapterList>[number] =>
            item !== null
        )
      );

  const availableChapters = authorizedChapterList.map(
    (item) => Number(item.chapter_number)
  );

  const previousChapter = availableChapters
    .filter((number) => number < chapterNumber)
    .at(-1);

  const nextChapter = availableChapters.find(
    (number) => number > chapterNumber
  );

  // Generate short-lived signed URLs for chapter images.
  const pages = await Promise.all(
    (pageData ?? []).map(async (page) => {
      const objectPath = getChapterObjectPath(page.image_url);

      const { data, error } = await supabaseAdmin.storage
        .from("chapter-pages")
        .createSignedUrl(objectPath, 300);

      if (error || !data?.signedUrl) {
        console.error(
          "Failed to generate chapter image URL:",
          error
        );

        throw new Error("Unable to securely load chapter images.");
      }

      return {
        pageNumber: page.page_number,
        imageUrl: data.signedUrl,
      };
    })
  );

  return (
    <main className="reader-page">
      <div className="detail-breadcrumb">
        <Link href="/">Home</Link>
        {" / "}
        <Link href={`/manhua/${comic.slug}`}>{comic.title}</Link>
        {" / "}
        <Link href={`/manhua/${comic.slug}`}>
          {languageEdition.language_name}
        </Link>
        {" / "}
        Chapter {chapterNumber}
      </div>

      <Reader
        title={comic.title}
        chapter={chapterNumber}
        chapterTitle={chapterData.title}
        languageName={languageEdition.language_name}
        pages={pages}
      />

      <div className="reader-bottom">
        {previousChapter ? (
          <Link
            href={`/read/${comic.slug}/${language}/${previousChapter}`}
          >
            ← Previous chapter
          </Link>
        ) : (
          <span>First available chapter</span>
        )}

        {nextChapter ? (
          <Link
            href={`/read/${comic.slug}/${language}/${nextChapter}`}
          >
            Next chapter →
          </Link>
        ) : (
          <span>Latest available chapter</span>
        )}
      </div>
    </main>
  );
}
