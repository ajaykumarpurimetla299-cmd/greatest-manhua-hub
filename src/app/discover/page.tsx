
"use client";

import { useState } from "react";

type Manhua = {
  externalId: string;
  title: string;
  description: string | null;
  year: string | null;
  genres: string[];
  sourceUrl: string;
};

type SearchResponse = {
  source: string;
  attribution: string;
  totalMatches: number;
  returned: number;
  results: Manhua[];
  error?: string;
};

export default function DiscoverPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Manhua[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchManhua(nextPage = 1) {
    if (query.trim().length < 2) {
      setError("Enter at least two characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/catalog/mangaupdates/search",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            search: query.trim(),
            page: nextPage,
          }),
        }
      );

      const data = (await response.json()) as SearchResponse;

      if (!response.ok) {
        throw new Error(data.error || "Search failed.");
      }

      setResults(data.results || []);
      setTotal(data.totalMatches || 0);
      setPage(nextPage);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to search manhua."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="catalog-section">
      <div className="eyebrow">EXTERNAL CATALOG</div>

      <h1>
        Discover <span>Manhua</span>
      </h1>

      <p>
        Search real manhua titles and explore their metadata.
        Chapter reading is available only where authorized content exists.
      </p>

      <form
        className="flex flex-wrap gap-3 my-8"
        onSubmit={(event) => {
          event.preventDefault();
          searchManhua(1);
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search manhua titles..."
          className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white"
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-violet-600 px-6 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && (
        <p className="text-red-400 mb-5">{error}</p>
      )}

      {results.length > 0 && (
        <p className="muted-text mb-5">
          {results.length} results displayed · {total} total API matches
        </p>
      )}

      <div className="space-y-5">
        {results.map((manhua) => (
          <article
            key={manhua.externalId}
            className="rounded-xl border border-gray-700 bg-gray-900 p-5"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">
                  {manhua.title}
                </h2>

                <p className="text-sm text-gray-400 mt-1">
                  Year: {manhua.year || "Unknown"}
                </p>
              </div>

              <a
                href={manhua.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-400 hover:underline"
              >
                View MangaUpdates
              </a>
            </div>

            {manhua.description && (
              <p className="mt-4 text-sm text-gray-300 whitespace-pre-line">
                {manhua.description}
              </p>
            )}

            <div className="flex flex-wrap gap-2 mt-4">
              {manhua.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full bg-gray-800 px-3 py-1 text-xs"
                >
                  {genre}
                </span>
              ))}
            </div>

            <p className="mt-4 text-xs text-gray-500">
              External catalog listing · No chapters hosted here
            </p>
          </article>
        ))}
      </div>

      {results.length > 0 && (
        <div className="flex gap-3 mt-8">
          <button
            disabled={loading || page <= 1}
            onClick={() => searchManhua(page - 1)}
            className="rounded-lg border border-gray-700 px-5 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span className="py-2">Page {page}</span>

          <button
            disabled={loading || results.length === 0}
            onClick={() => searchManhua(page + 1)}
            className="rounded-lg border border-gray-700 px-5 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <p className="text-xs text-gray-500 mt-10">
        {`Metadata search powered by MangaUpdates. ${"Please visit the source for full series information."}`}
      </p>
    </main>
  );
}
