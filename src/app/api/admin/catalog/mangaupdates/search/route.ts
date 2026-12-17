
import { NextRequest, NextResponse } from "next/server";
import { getAdminUser } from "@/lib/providers/admin";

type SearchBody = {
  search?: unknown;
  page?: unknown;
};

type MangaUpdatesRecord = {
  series_id: number;
  title: string;
  url: string;
  type?: string;
  description?: string;
  year?: string;
  genres?: Array<{ genre: string }>;
  last_updated?: {
    as_rfc3339?: string;
  };
};

type MangaUpdatesResponse = {
  total_hits?: number;
  results?: Array<{
    record: MangaUpdatesRecord;
  }>;
};

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");

    if (!origin || origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as SearchBody;

    if (
      typeof body.search !== "string" ||
      body.search.trim().length < 2 ||
      body.search.trim().length > 100
    ) {
      return NextResponse.json(
        { error: "Search must contain 2 to 100 characters." },
        { status: 400 }
      );
    }

    const page =
      typeof body.page === "number" &&
      Number.isInteger(body.page) &&
      body.page >= 1 &&
      body.page <= 1000
        ? body.page
        : 1;

    const apiResponse = await fetch(
      "https://api.mangaupdates.com/v1/series/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          search: body.search.trim(),
          stype: "title",
          page,
          perpage: 100,
        }),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!apiResponse.ok) {
      return NextResponse.json(
        { error: "MangaUpdates search failed." },
        { status: 502 }
      );
    }

    const data =
      (await apiResponse.json()) as MangaUpdatesResponse;

    const results = Array.isArray(data.results)
      ? data.results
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
            sourceUpdatedAt:
              item.record.last_updated?.as_rfc3339 ?? null,
          }))
      : [];

    return NextResponse.json({
      source: "MangaUpdates",
      search: body.search.trim(),
      page,
      totalMatches: data.total_hits ?? 0,
      returned: results.length,
      results,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to search MangaUpdates." },
      { status: 500 }
    );
  }
}
