
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type Manhua = {
  externalId: string;
  title: string;
  description: string | null;
  year: string | null;
  genres: string[];
  sourceUrl: string;
  sourceUpdatedAt: string | null;
};

type SearchResponse = {
  source: string;
  search: string;
  page: number;
  totalMatches: number;
  returned: number;
  results: Manhua[];
};

type ErrorResponse = {
  error?: string;
};

type ImportResponse = {
  success?: boolean;
  message?: string;
  error?: string;
};

export default function MangaUpdatesSearch() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Manhua[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [importingId, setImportingId] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<
    Record<string, string>
  >({});

  async function fetchResults(
    pageNumber: number,
    append: boolean
  ) {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setResults([]);
      setTotalMatches(0);
      setImportStatus({});
    }

    setError("");

    try {
      const response = await fetch(
        "/api/admin/catalog/mangaupdates/search",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            search: search.trim(),
            page: pageNumber,
          }),
        }
      );

      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof (data as ErrorResponse).error === "string"
            ? (data as ErrorResponse).error
            : "Search failed.";

        throw new Error(message);
      }

      const searchData = data as SearchResponse;
      const newResults = Array.isArray(searchData.results)
        ? searchData.results
        : [];

      if (append) {
        setResults((previous) => {
          const existingIds = new Set(
            previous.map((item) => item.externalId)
          );

          return [
            ...previous,
            ...newResults.filter(
              (item) => !existingIds.has(item.externalId)
            ),
          ];
        });
      } else {
        setResults(newResults);
      }

      setTotalMatches(
        typeof searchData.totalMatches === "number"
          ? searchData.totalMatches
          : 0
      );

      setPage(pageNumber);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Search failed."
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (search.trim().length < 2) {
      setError("Enter at least two characters.");
      return;
    }

    await fetchResults(1, false);
  }

  async function handleLoadMore() {
    if (loading || loadingMore || results.length === 0) return;

    await fetchResults(page + 1, true);
  }

  async function handleImport(manhua: Manhua) {
    setImportingId(manhua.externalId);

    setImportStatus((previous) => ({
      ...previous,
      [manhua.externalId]: "",
    }));

    try {
      const response = await fetch(
        "/api/admin/catalog/mangaupdates/import",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(manhua),
        }
      );

      const data = (await response.json()) as ImportResponse;

      if (!response.ok) {
        throw new Error(data.error || "Unable to import metadata.");
      }

      setImportStatus((previous) => ({
        ...previous,
        [manhua.externalId]:
          data.message || "Metadata imported successfully.",
      }));
    } catch (err) {
      setImportStatus((previous) => ({
        ...previous,
        [manhua.externalId]:
          err instanceof Error
            ? err.message
            : "Unable to import metadata.",
      }));
    } finally {
      setImportingId(null);
    }
  }

  const hasMore = results.length > 0 && page < 1000;

  return (
    <section className="mt-8 space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">
          Manhua Catalog Search
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Search MangaUpdates for real manhua metadata.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="flex flex-wrap gap-3"
      >
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search manhua titles..."
          className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white"
        />

        <button
          type="submit"
          disabled={loading || loadingMore}
          className="rounded-lg bg-violet-600 px-6 py-3 font-medium text-white disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      {!loading && results.length > 0 && (
        <p className="text-sm text-gray-400">
          Showing {results.length} displayed manhua results.
          Total API matches: {totalMatches}
        </p>
      )}

      {!loading && results.length === 0 && !error && (
        <p className="text-sm text-gray-500">
          Search for a title to see matching manhua.
        </p>
      )}

      <div className="space-y-4">
        {results.map((manhua) => (
          <article
            key={manhua.externalId}
            className="rounded-xl border border-gray-700 bg-gray-900 p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {manhua.title}
                </h3>

                <p className="mt-1 text-sm text-gray-400">
                  Year: {manhua.year || "Unknown"} · ID:{" "}
                  {manhua.externalId}
                </p>
              </div>

              <a
                href={manhua.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-violet-400 hover:underline"
              >
                MangaUpdates source
              </a>
            </div>

            {manhua.description && (
              <p className="mt-3 whitespace-pre-line text-sm text-gray-300">
                {manhua.description}
              </p>
            )}

            {manhua.genres.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {manhua.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full bg-gray-800 px-3 py-1 text-xs text-gray-300"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-4 text-xs text-gray-500">
              Metadata preview only. No cover or chapter content imported.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleImport(manhua)}
                disabled={importingId !== null}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {importingId === manhua.externalId
                  ? "Checking permission..."
                  : "Import metadata"}
              </button>

              {importStatus[manhua.externalId] && (
                <p className="text-sm text-gray-300">
                  {importStatus[manhua.externalId]}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="rounded-lg border border-violet-500 px-8 py-3 font-medium text-violet-300 transition hover:bg-violet-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingMore ? "Loading more..." : "Load More Results"}
          </button>
        </div>
      )}
    </section>
  );
}
