
import { NextRequest, NextResponse } from "next/server";

type MangaUpdatesRecord = {
  series_id: number;
  title: string;
  url: string;
  type?: string;
  description?: string;
  year?: string;
  genres?: Array<{ genre: string }>;
};

type MangaUpdatesResponse = {
  total_hits?: number;
  results?: Array<{
    record: MangaUpdatesRecord;
  }>;
};

export async function POST(request: NextRequest) {
  try {
    const body: {
        search?: unknown;
        page?: unknown;
    } = await request.json();

    const search =
      typeof body.search === "string"
        ? body.search.trim()
        : "";

    const page =
      typeof body.page === "number" &&
      Number.isInteger(body.page) &&
      body.page >= 1 &&
      body.page <= 1000
        ? body.page
        : 1;

    if (search.length < 2 || search.length > 100) {
      return NextResponse.json(
        { error: "Search must contain 2 to 100 characters." },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://api.mangaupdates.com/v1/series/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          search,
          stype: "title",
          type: ["Manhua"],
          page,
          perpage: 25,
        }),
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "MangaUpdates catalog is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data =
      (await response.json()) as MangaUpdatesResponse;

    const results = (data.results ?? [])
      .filter((item) => item.record?.type === "Manhua")
      .map((item) => ({
        externalId: String(item.record.series_id),
        title: item.record.title,
        description: item.record.description ?? null,
        year: item.record.year ?? null,
        genres: (item.record.genres ?? []).map(
          (genre) => genre.genre
        ),
        sourceUrl: item.record.url,
      }));

    return NextResponse.json({
      source: "MangaUpdates",
      attribution: "Metadata provided by MangaUpdates.",
      search,
      page,
      totalMatches: data.total_hits ?? 0,
      returned: results.length,
      results,
    });
  } catch (error) {
    console.error("Public MangaUpdates search failed:", error);

    return NextResponse.json(
      { error: "Unable to search the external catalog." },
      { status: 500 }
    );
  }
}
