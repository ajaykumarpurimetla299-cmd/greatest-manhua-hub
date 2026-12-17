
import { NextRequest, NextResponse } from "next/server";

const MANGADEX_API = "https://api.mangadex.org";
const USER_AGENT = "GreatestManhuaHub/1.0";

type MangaDexManga = {
  id: string;
  attributes: {
    title: Record<string, string>;
    altTitles?: Array<Record<string, string>>;
    description?: Record<string, string>;
    originalLanguage?: string;
    status?: string;
  };
};

type MangaDexChapter = {
  id: string;
  attributes: {
    chapter: string | null;
    title: string | null;
    volume: string | null;
    translatedLanguage: string;
    pages: number;
    publishAt: string;
    externalUrl?: string | null;
  };
  relationships?: Array<{
    id: string;
    type: string;
  }>;
};

function getTitle(
  titles: Record<string, string> | undefined
): string {
  if (!titles) return "Untitled";

  return (
    titles.en ||
    titles["zh"] ||
    titles["zh-hk"] ||
    Object.values(titles)[0] ||
    "Untitled"
  );
}

function isValidMangaDexId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

async function mangaDexFetch(url: URL): Promise<Response> {
  return fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const mangaId = searchParams.get("mangaId");
    const title = searchParams.get("title")?.trim();
    const language = searchParams.get("language")?.trim();

    // Return chapters for a selected MangaDex series.
    if (mangaId) {
      if (!isValidMangaDexId(mangaId)) {
        return NextResponse.json(
          { error: "Invalid MangaDex manga ID." },
          { status: 400 }
        );
      }

      if (
        language &&
        !/^[a-z]{2,3}(?:-[a-z]{2,3})?$/i.test(language)
      ) {
        return NextResponse.json(
          { error: "Invalid language code." },
          { status: 400 }
        );
      }

      const url = new URL(
        `${MANGADEX_API}/manga/${mangaId}/feed`
      );

      url.searchParams.set("limit", "100");
      url.searchParams.set("offset", "0");
      url.searchParams.set("order[chapter]", "desc");
      url.searchParams.set("order[publishAt]", "desc");
      url.searchParams.set("includeExternalUrl", "1");
      url.searchParams.append("includes[]", "scanlation_group");

      if (language) {
        url.searchParams.append("translatedLanguage[]", language);
      }

      const response = await mangaDexFetch(url);

      if (!response.ok) {
        return NextResponse.json(
          {
            error: `MangaDex chapter request failed (${response.status}).`,
          },
          { status: response.status === 429 ? 429 : 502 }
        );
      }

      const payload = (await response.json()) as {
        data?: MangaDexChapter[];
        total?: number;
      };

      const chapters = (payload.data ?? []).map((chapter) => {
        const groups =
          chapter.relationships
            ?.filter(
              (relationship) =>
                relationship.type === "scanlation_group"
            )
            .map((relationship) => relationship.id) ?? [];

        return {
          id: chapter.id,
          chapter: chapter.attributes.chapter,
          title: chapter.attributes.title,
          volume: chapter.attributes.volume,
          language: chapter.attributes.translatedLanguage,
          pages: chapter.attributes.pages,
          publishAt: chapter.attributes.publishAt,
          externalUrl: chapter.attributes.externalUrl ?? null,
          scanlationGroupIds: groups,
          sourceUrl: `https://mangadex.org/chapter/${chapter.id}`,
        };
      });

      return NextResponse.json(
        {
          source: "MangaDex",
          mangaId,
          total: payload.total ?? chapters.length,
          returned: chapters.length,
          chapters,
        },
        {
          headers: {
            "Cache-Control": "public, max-age=60, s-maxage=60",
          },
        }
      );
    }

    // Search for a MangaDex series by title.
    if (!title || title.length < 2 || title.length > 150) {
      return NextResponse.json(
        { error: "Provide a title between 2 and 150 characters." },
        { status: 400 }
      );
    }

    const url = new URL(`${MANGADEX_API}/manga`);

    url.searchParams.set("title", title);
    url.searchParams.set("limit", "10");
    url.searchParams.set("offset", "0");
    url.searchParams.append("includes[]", "cover_art");

    const response = await mangaDexFetch(url);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: `MangaDex search failed (${response.status}).`,
        },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const payload = (await response.json()) as {
      data?: MangaDexManga[];
      total?: number;
    };

    const manga = (payload.data ?? []).map((item) => ({
      id: item.id,
      title: getTitle(item.attributes.title),
      altTitles: (item.attributes.altTitles ?? []).map(getTitle),
      description: getTitle(item.attributes.description),
      originalLanguage: item.attributes.originalLanguage ?? null,
      status: item.attributes.status ?? null,
      sourceUrl: `https://mangadex.org/title/${item.id}`,
    }));

    return NextResponse.json(
      {
        source: "MangaDex",
        search: title,
        total: payload.total ?? manga.length,
        results: manga,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=60",
        },
      }
    );
  } catch (error) {
    console.error("MangaDex API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve MangaDex information." },
      { status: 500 }
    );
  }
}
