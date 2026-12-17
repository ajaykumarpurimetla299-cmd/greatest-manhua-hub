
import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";

export type MangaUpdatesImportRecord = {
  externalId: string;
  title: string;
  description?: string | null;
  year?: string | null;
  genres?: string[];
  sourceUrl: string;
  sourceUpdatedAt?: string | null;
};

export type MangaUpdatesBatchSummary = {
  discovered: number;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  message: string;
};

function createSlug(title: string, externalId: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

  return `${base || "manhua"}-${externalId}`;
}

function isValidSourceUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      (url.hostname === "mangaupdates.com" ||
        url.hostname.endsWith(".mangaupdates.com"))
    );
  } catch {
    return false;
  }
}

function normalizeGenres(genres: string[] | undefined): string[] {
  if (!Array.isArray(genres)) {
    return [];
  }

  return Array.from(
    new Set(
      genres
        .filter(
          (genre) =>
            typeof genre === "string" &&
            genre.trim().length > 0 &&
            genre.trim().length <= 100
        )
        .map((genre) => genre.trim())
    )
  ).slice(0, 30);
}

function normalizeYear(value: string | null | undefined): number | null {
  if (!value || !/^\d{4}$/.test(value)) {
    return null;
  }

  const year = Number(value);

  return year >= 1900 && year <= 2100 ? year : null;
}

function normalizeUpdatedAt(
  value: string | null | undefined
): string | null {
  if (!value) {
    return null;
  }

  const timestamp = Date.parse(value);

  return Number.isNaN(timestamp)
    ? null
    : new Date(timestamp).toISOString();
}

async function getOrCreateGenre(name: string): Promise<string> {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!slug) {
    throw new Error("Invalid genre name.");
  }

  const { data: existing, error: lookupError } = await supabaseAdmin
    .from("genres")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (lookupError) {
    throw new Error("Unable to look up genre.");
  }

  if (existing) {
    return existing.id;
  }

  const { data: inserted, error: insertError } = await supabaseAdmin
    .from("genres")
    .insert({
      name,
      slug,
    })
    .select("id")
    .single();

  if (!insertError && inserted) {
    return inserted.id;
  }

  // A concurrent import may have created this genre.
  const { data: concurrent, error: concurrentError } = await supabaseAdmin
    .from("genres")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (concurrentError || !concurrent) {
    throw new Error("Unable to create or retrieve genre.");
  }

  return concurrent.id;
}

async function attachGenres(
  comicId: string,
  genres: string[]
): Promise<void> {
  for (const genreName of genres) {
    const genreId = await getOrCreateGenre(genreName);

    const { data: relation, error: lookupError } = await supabaseAdmin
      .from("comic_genres")
      .select("comic_id")
      .eq("comic_id", comicId)
      .eq("genre_id", genreId)
      .maybeSingle();

    if (lookupError) {
      throw new Error("Unable to check comic genre relationship.");
    }

    if (relation) {
      continue;
    }

    const { error: insertError } = await supabaseAdmin
      .from("comic_genres")
      .insert({
        comic_id: comicId,
        genre_id: genreId,
      });

    if (insertError) {
      throw new Error("Unable to attach genre to manhua.");
    }
  }
}

async function importOneRecord(
  sourceId: string,
  record: MangaUpdatesImportRecord
): Promise<"created" | "updated" | "skipped"> {
  const externalId = record.externalId.trim();
  const title = record.title.trim();
  const sourceUrl = record.sourceUrl.trim();

  if (
    !/^\d{1,20}$/.test(externalId) ||
    !title ||
    title.length > 300 ||
    !isValidSourceUrl(sourceUrl)
  ) {
    throw new Error("Invalid MangaUpdates record.");
  }

  const description =
    typeof record.description === "string"
      ? record.description.slice(0, 20000)
      : null;

  const releaseYear = normalizeYear(record.year);
  const sourceUpdatedAt = normalizeUpdatedAt(record.sourceUpdatedAt);
  const genres = normalizeGenres(record.genres);

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("comics")
    .select("id")
    .eq("metadata_source_id", sourceId)
    .eq("source_external_id", externalId)
    .maybeSingle();

  if (existingError) {
    throw new Error("Unable to check existing manhua metadata.");
  }

  let comicId: string;
  let wasCreated = false;

  if (existing) {
    comicId = existing.id;

    const { error: updateError } = await supabaseAdmin
      .from("comics")
      .update({
        description,
        release_year: releaseYear,
        source_url: sourceUrl,
        source_updated_at: sourceUpdatedAt,
      })
      .eq("id", comicId);

    if (updateError) {
      throw new Error("Unable to update existing manhua metadata.");
    }
  } else {
    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("comics")
      .insert({
        title,
        slug: createSlug(title, externalId),
        description,
        author: null,
        artist: null,
        cover_url: null,
        release_year: releaseYear,
        status: "ongoing",
        is_published: false,
        content_source: "metadata_only",
        metadata_source_id: sourceId,
        source_external_id: externalId,
        source_url: sourceUrl,
        source_updated_at: sourceUpdatedAt,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      // A duplicate can occur if two sync jobs race.
      const { data: concurrent, error: concurrentError } =
        await supabaseAdmin
          .from("comics")
          .select("id")
          .eq("metadata_source_id", sourceId)
          .eq("source_external_id", externalId)
          .maybeSingle();

      if (concurrentError || !concurrent) {
        throw new Error("Unable to create manhua metadata draft.");
      }

      comicId = concurrent.id;
    } else {
      comicId = inserted.id;
      wasCreated = true;
    }
  }

  try {
    await attachGenres(comicId, genres);
  } catch (error) {
    if (wasCreated) {
      await supabaseAdmin.from("comics").delete().eq("id", comicId);
    }

    throw error;
  }

  if (wasCreated) {
    return "created";
  }

  return existing ? "updated" : "skipped";
}

export async function importMangaUpdatesBatch(
  records: MangaUpdatesImportRecord[]
): Promise<MangaUpdatesBatchSummary> {
  const summary: MangaUpdatesBatchSummary = {
    discovered: records.length,
    created: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
    message: "",
  };

  if (!Array.isArray(records) || records.length === 0) {
    summary.message = "No MangaUpdates records were provided.";
    return summary;
  }

  if (records.length > 100) {
    throw new Error("A batch cannot contain more than 100 records.");
  }

  const { data: source, error: sourceError } = await supabaseAdmin
    .from("catalog_sources")
    .select("id, metadata_permission, enabled")
    .eq("provider_key", "mangaupdates")
    .maybeSingle();

  if (sourceError || !source) {
    throw new Error("MangaUpdates catalog source is not configured.");
  }

  if (source.enabled !== true) {
    throw new Error("MangaUpdates catalog source is disabled.");
  }

  if (source.metadata_permission !== "approved") {
    throw new Error(
      "MangaUpdates metadata permission has not been approved."
    );
  }

  for (const record of records) {
    try {
      const result = await importOneRecord(source.id, record);

      summary[result]++;
    } catch {
      summary.failed++;
    }
  }

  summary.message =
    `Processed ${summary.discovered} records: ` +
    `${summary.created} created, ${summary.updated} updated, ` +
    `${summary.skipped} skipped, ${summary.failed} failed.`;

  return summary;
}
