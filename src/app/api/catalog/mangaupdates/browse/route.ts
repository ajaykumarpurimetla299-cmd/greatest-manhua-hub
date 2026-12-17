import { connection, NextRequest, NextResponse } from "next/server";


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

export async function GET(request: NextRequest) {
    await connection();
  try {
    const params = request.nextUrl.searchParams;

    const letter = (params.get("letter") || "A").toUpperCase();
    const page = Number(params.get("page") || "1");

    if (!/^[A-Z]$/.test(letter)) {
      return NextResponse.json(
        { error: "Invalid catalog letter." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      page > 1000
    ) {
      return NextResponse.json(
        { error: "Invalid catalog page." },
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
          type: ["Manhua"],
          letter,
          orderby: "score",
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
      .filter(
        (item) =>
          Boolean(item.record?.title) &&
          Boolean(item.record?.series_id)
      )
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
      letter,
      page,
      totalMatches: data.total_hits ?? 0,
      returned: results.length,
      results,
    });
  } catch (error) {
    console.error("MangaUpdates catalog browse failed:", error);

    return NextResponse.json(
      { error: "Unable to load the manhua catalog." },
      { status: 500 }
    );
  }
}
