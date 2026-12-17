
"use client";

import { useEffect, useMemo, useState } from "react";
import type { Comic } from "@/types/comic";
import ComicGrid from "@/components/comic/ComicGrid";
import SearchBar from "@/components/search/SearchBar";

type CatalogManhua = {
  externalId: string;
  title: string;
  description: string | null;
  year: string | null;
  genres: string[];
  sourceUrl: string;
};

type BrowseResponse = {
  totalMatches: number;
  returned: number;
  results: CatalogManhua[];
  error?: string;
};

export default function HomeCatalog({
  items,
  genres,
}: {
  items: Comic[];
  genres: string[];
}) {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");

  const [page, setPage] = useState(1);
  const [catalog, setCatalog] = useState<CatalogManhua[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchCatalogPage(pageNumber: number) {
    const response = await fetch(
      `/api/catalog/mangaupdates/browse?letter=A&page=${pageNumber}`
    );

    const data = (await response.json()) as BrowseResponse;

    if (!response.ok) {
      throw new Error(data.error || "Unable to load the catalog.");
    }

    return data;
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialCatalog() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchCatalogPage(1);

        if (cancelled) return;

        setCatalog(data.results || []);
        setTotal(data.totalMatches || 0);
        setPage(1);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load manhua."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialCatalog();

    return () => {
      cancelled = true;
    };
  }, []);

  async function loadMore() {
    if (loading || catalog.length >= total) return;

    setLoading(true);
    setError("");

    const nextPage = page + 1;

    try {
      const data = await fetchCatalogPage(nextPage);

      const newResults = data.results || [];

      setCatalog((previous) => {
        const existingIds = new Set(
          previous.map((item) => item.externalId)
        );

        const uniqueResults = newResults.filter(
          (item) => !existingIds.has(item.externalId)
        );

        return [...previous, ...uniqueResults];
      });

      setTotal(data.totalMatches || total);
      setPage(nextPage);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load more manhua."
      );
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(
    () =>
      items.filter(
        (comic) =>
          comic.title.toLowerCase().includes(search.toLowerCase()) &&
          (genre === "All" || comic.genre.includes(genre))
      ),
    [items, search, genre]
  );

  return (
    <>
      <section className="catalog-section" id="catalog">
        <div className="section-heading">
          <div>
            <div className="eyebrow">DISCOVER NEW WORLDS</div>

            <h2>
              Browse All <span>Manhua</span>
            </h2>

            <p>
              Discover manhua from the MangaUpdates catalog.
            </p>

            <p className="text-sm text-gray-400 mt-2">
              Showing {catalog.length.toLocaleString()} of{" "}
              {total.toLocaleString()} catalog records.
            </p>
          </div>
        </div>

        {loading && catalog.length === 0 && (
          <p className="muted-text">
            Loading manhua catalog...
          </p>
        )}

        {error && catalog.length === 0 && (
          <div className="empty-state">
            <p>{error}</p>

            <button
              className="primary-button"
              onClick={async () => {
                setLoading(true);
                setError("");

                try {
                  const data = await fetchCatalogPage(1);
                  setCatalog(data.results || []);
                  setTotal(data.totalMatches || 0);
                  setPage(1);
                } catch (err) {
                  setError(
                    err instanceof Error
                      ? err.message
                      : "Unable to load manhua."
                  );
                } finally {
                  setLoading(false);
                }
              }}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && catalog.length === 0 && (
          <p className="empty-state">
            No manhua records found.
          </p>
        )}

        <div className="comic-grid">
          {catalog.map((manhua) => (
            <article
              key={manhua.externalId}
              className="comic-card"
            >
              <div className="comic-cover cover-one">
                <div className="cover-decoration">✦</div>

                <span className="comic-tag">
                  MANHUA
                </span>

                <div className="cover-title">
                  {manhua.title}
                </div>

                <div className="cover-subtitle">
                  CATALOG LISTING
                </div>
              </div>

              <div className="comic-info">
                <div className="comic-category">
                  {manhua.genres.length
                    ? manhua.genres.join(" · ")
                    : "Manhua"}
                </div>

                <h3>{manhua.title}</h3>

                <div className="comic-meta">
                  <span>
                    {manhua.year || "Year unknown"}
                  </span>

                  <span className="status">
                    <i />
                    Catalog
                  </span>
                </div>

                {manhua.description && (
                  <p className="mt-3 text-sm text-gray-400 line-clamp-3">
                    {manhua.description}
                  </p>
                )}

                <a
                  href={manhua.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-400 text-sm mt-3 inline-block"
                >
                  View source information
                </a>

                <p className="text-xs text-gray-500 mt-2">
                  Chapter availability not yet verified
                </p>
              </div>
            </article>
          ))}
        </div>

        {catalog.length > 0 && catalog.length < total && (
          <div className="flex justify-center mt-10">
            <button
              className="primary-button"
              disabled={loading}
              onClick={() => void loadMore()}
            >
              {loading
                ? "Loading..."
                : "Load More Manhua"}
            </button>
          </div>
        )}

        {error && catalog.length > 0 && (
          <p className="text-sm text-red-400 text-center mt-3">
            {error}
          </p>
        )}

        {catalog.length > 0 && catalog.length >= total && (
          <p className="text-sm text-gray-400 text-center mt-8">
            You have reached the end of this catalog listing.
          </p>
        )}

        <p className="text-xs text-gray-500 mt-6">
          Catalog metadata provided by MangaUpdates.
        </p>
      </section>

      <section className="catalog-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              YOUR WEBSITE LIBRARY
            </div>

            <h2>
              Published <span>Titles</span>
            </h2>

            <p>
              Manhua already added to your website.
            </p>
          </div>

          <SearchBar
            value={search}
            onChange={setSearch}
          />
        </div>

        <div className="genre-list">
          <button
            className={genre === "All" ? "genre active" : "genre"}
            onClick={() => setGenre("All")}
          >
            All
          </button>

          {genres.map((item) => (
            <button
              key={item}
              className={
                genre === item ? "genre active" : "genre"
              }
              onClick={() => setGenre(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <ComicGrid items={filtered} />
      </section>
    </>
  );
}
