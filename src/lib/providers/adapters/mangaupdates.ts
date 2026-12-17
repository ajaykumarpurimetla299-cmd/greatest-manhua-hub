
import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";

import {
  importMangaUpdatesBatch,
  type MangaUpdatesImportRecord,
} from "@/lib/providers/mangaupdates-import";

import type {
  ProviderAdapter,
  ProviderSyncContext,
  ProviderSyncSummary,
} from "@/lib/providers/adapters/types";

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

async function verifyMetadataAuthorization(): Promise<void> {
  const { data: source, error } = await supabaseAdmin
    .from("catalog_sources")
    .select("enabled, metadata_permission")
    .eq("provider_key", "mangaupdates")
    .maybeSingle();

  if (error || !source) {
    throw new Error("MangaUpdates catalog source is not configured.");
  }

  if (source.enabled !== true || source.metadata_permission !== "approved") {
    throw new Error(
      "MangaUpdates synchronization blocked: metadata permission is not approved."
    );
  }
}

export const mangaUpdatesAdapter: ProviderAdapter = {
  providerKey: "mangaupdates",

  capabilities: {
    metadata: true,
    covers: false,
    chapters: false,
    chapterPages: false,
  },

  async syncCatalog(
    context: ProviderSyncContext
  ): Promise<ProviderSyncSummary> {
    // Check authorization before making any external API request.
    await verifyMetadataAuthorization();

    const searchTerm = context.searchTerm?.trim();

    if (!searchTerm || searchTerm.length < 2 || searchTerm.length > 100) {
      throw new Error(
        "A search term between 2 and 100 characters is required."
      );
    }

    const page = context.page ?? 1;

    if (!Number.isInteger(page) || page < 1 || page > 1000) {
      throw new Error("Invalid MangaUpdates search page.");
    }

    const baseUrl =
      context.provider.base_url?.replace(/\/+$/, "") ||
      "https://api.mangaupdates.com/v1";

    const response = await fetch(`${baseUrl}/series/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        search: searchTerm,
        stype: "title",
        page,
        perpage: 100,
      }),
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`MangaUpdates returned HTTP ${response.status}.`);
    }

    const payload: unknown = await response.json();

    if (
      typeof payload !== "object" ||
      payload === null ||
      !("results" in payload) ||
      !Array.isArray(payload.results)
    ) {
      throw new Error("MangaUpdates returned an unexpected response.");
    }

    const data = payload as MangaUpdatesResponse;

    const records: MangaUpdatesImportRecord[] = (
      data.results ?? []
    )
      .filter(
        (item) => item?.record?.type?.toLowerCase() === "manhua"
      )
      .map((item) => {
        const record = item.record;

        return {
          externalId: String(record.series_id),
          title: record.title,
          description: record.description ?? null,
          year: record.year ?? null,
          genres: (record.genres ?? []).map((genre) => genre.genre),
          sourceUrl: record.url,
          sourceUpdatedAt: record.last_updated?.as_rfc3339 ?? null,
        };
      });

    if (records.length === 0) {
      return {
        discovered: 0,
        created: 0,
        updated: 0,
        skipped: 0,
        failed: 0,
        message: "No manhua records were found on this search page.",
      };
    }

    const result = await importMangaUpdatesBatch(records);

    return {
      discovered: result.discovered,
      created: result.created,
      updated: result.updated,
      skipped: result.skipped,
      failed: result.failed,
      message: result.message,
    };
  },
};
