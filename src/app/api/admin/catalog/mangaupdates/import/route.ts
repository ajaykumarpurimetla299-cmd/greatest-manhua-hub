
import { NextRequest, NextResponse } from "next/server";
import { getAdminUser } from "@/lib/providers/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

type ImportBody = {
  externalId?: unknown;
  title?: unknown;
  description?: unknown;
  year?: unknown;
  genres?: unknown;
  sourceUrl?: unknown;
  sourceUpdatedAt?: unknown;
};

function createSlug(title: string, externalId: string) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);

  return `${base || "manhua"}-${externalId}`;
}

function isValidSourceUrl(value: string) {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      (url.hostname === "mangaupdates.com" ||
        url.hostname === "www.mangaupdates.com")
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Validate request origin.
    const origin = request.headers.get("origin");

    if (!origin || origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    // Verify administrator.
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    // Read request body.
    const body = (await request.json()) as ImportBody;

    if (
      typeof body.externalId !== "string" ||
      !/^\d{1,20}$/.test(body.externalId)
    ) {
      return NextResponse.json(
        { error: "Invalid MangaUpdates series ID." },
        { status: 400 }
      );
    }

    if (
      typeof body.title !== "string" ||
      body.title.trim().length < 1 ||
      body.title.trim().length > 300
    ) {
      return NextResponse.json(
        { error: "Invalid manhua title." },
        { status: 400 }
      );
    }

    if (
      typeof body.sourceUrl !== "string" ||
      !isValidSourceUrl(body.sourceUrl)
    ) {
      return NextResponse.json(
        { error: "Invalid MangaUpdates source URL." },
        { status: 400 }
      );
    }

    const title = body.title.trim();
    const externalId = body.externalId;

    const description =
      typeof body.description === "string"
        ? body.description.slice(0, 20000)
        : null;

    const genres = Array.isArray(body.genres)
      ? [
          ...new Set(
            body.genres
              .filter(
                (genre): genre is string =>
                  typeof genre === "string" &&
                  genre.trim().length > 0 &&
                  genre.trim().length <= 100
              )
              .map((genre) => genre.trim())
          ),
        ].slice(0, 30)
      : [];

    const year =
      typeof body.year === "string" && /^\d{4}$/.test(body.year)
        ? Number(body.year)
        : null;

    const sourceUpdatedAt =
      typeof body.sourceUpdatedAt === "string" &&
      !Number.isNaN(Date.parse(body.sourceUpdatedAt))
        ? body.sourceUpdatedAt
        : null;

    // Check MangaUpdates catalog source.
    const { data: source, error: sourceError } = await supabaseAdmin
      .from("catalog_sources")
      .select("id, metadata_permission, enabled")
      .eq("provider_key", "mangaupdates")
      .maybeSingle();

    // Report actual database errors.
    if (sourceError) {
      console.error("MangaUpdates source query failed:", {
        message: sourceError.message,
        code: sourceError.code,
        details: sourceError.details,
        hint: sourceError.hint,
      });

      return NextResponse.json(
        {
          error:
            "Unable to query MangaUpdates catalog configuration. Check the server logs.",
        },
        { status: 500 }
      );
    }

    if (!source) {
      console.error(
        "MangaUpdates source was not found in the configured Supabase project."
      );

      return NextResponse.json(
        { error: "MangaUpdates catalog source was not found." },
        { status: 404 }
      );
    }

    // Permission check: metadata must be approved.
    if (source.metadata_permission !== "approved") {
      return NextResponse.json(
        {
          error:
            "Import blocked: MangaUpdates metadata permission has not been approved.",
          permission: source.metadata_permission,
        },
        { status: 409 }
      );
    }

    // Source must also be enabled.
    if (source.enabled !== true) {
      return NextResponse.json(
        {
          error:
            "Import blocked: MangaUpdates catalog source is disabled.",
        },
        { status: 409 }
      );
    }

    // Check duplicate MangaUpdates records.
    const { data: existing, error: duplicateError } = await supabaseAdmin
      .from("comics")
      .select("id, title, slug")
      .eq("metadata_source_id", source.id)
      .eq("source_external_id", externalId)
      .maybeSingle();

    if (duplicateError) {
      console.error("Duplicate check failed:", duplicateError);

      throw new Error("Unable to check for duplicate records.");
    }

    if (existing) {
      return NextResponse.json(
        {
          error: "This manhua has already been imported.",
          comic: existing,
        },
        { status: 409 }
      );
    }

    // Create an unpublished metadata-only draft.
    const { data: comic, error: insertError } = await supabaseAdmin
      .from("comics")
      .insert({
        title,
        slug: createSlug(title, externalId),
        description,
        author: null,
        artist: null,
        cover_url: null,
        release_year: year,
        status: "ongoing",
        is_published: false,
        content_source: "metadata_only",
        metadata_source_id: source.id,
        source_external_id: externalId,
        source_url: body.sourceUrl,
        source_updated_at: sourceUpdatedAt,
      })
      .select("id, title, slug")
      .single();

    if (insertError || !comic) {
      console.error("Comic insertion failed:", insertError);

      if (insertError?.code === "23505") {
        return NextResponse.json(
          {
            error: "This manhua or its source ID already exists.",
          },
          { status: 409 }
        );
      }

      throw new Error(
        `Unable to create comic draft: ${
          insertError?.message ?? "Unknown error"
        }`
      );
    }

    // Add genres to the imported comic.
    try {
      for (const genreName of genres) {
        const genreSlug = genreName
          .toLowerCase()
          .normalize("NFKD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

        if (!genreSlug) continue;

        const {
          data: existingGenre,
          error: genreLookupError,
        } = await supabaseAdmin
          .from("genres")
          .select("id")
          .eq("slug", genreSlug)
          .limit(1)
          .maybeSingle();

        if (genreLookupError) {
          console.error("Genre lookup failed:", genreLookupError);
          throw new Error("Unable to look up a genre.");
        }

        let genreId = existingGenre?.id;

        if (!genreId) {
          const { data: newGenre, error: genreInsertError } =
            await supabaseAdmin
              .from("genres")
              .insert({
                name: genreName,
                slug: genreSlug,
              })
              .select("id")
              .single();

          if (genreInsertError || !newGenre) {
            console.error("Genre insertion failed:", genreInsertError);
            throw new Error("Unable to create a genre.");
          }

          genreId = newGenre.id;
        }

        const { error: relationError } = await supabaseAdmin
          .from("comic_genres")
          .insert({
            comic_id: comic.id,
            genre_id: genreId,
          });

        if (relationError) {
          console.error("Comic genre relation failed:", relationError);
          throw new Error("Unable to link a genre to the comic.");
        }
      }
    } catch (genreError) {
      // Remove the draft if genre processing fails.
      await supabaseAdmin
        .from("comics")
        .delete()
        .eq("id", comic.id);

      throw genreError;
    }

    return NextResponse.json(
      {
        success: true,
        message: "Manhua metadata imported as an unpublished draft.",
        comic,
        importedGenres: genres.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("MangaUpdates import error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to import manhua metadata.",
      },
      { status: 500 }
    );
  }
}
