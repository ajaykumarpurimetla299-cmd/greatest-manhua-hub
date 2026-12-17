"use client";

import { useMemo, useState } from "react";
import type { Comic } from "@/types/comic";
import ComicGrid from "@/components/comic/ComicGrid";
import SearchBar from "@/components/search/SearchBar";

export default function SearchCatalog({
  items,
  initialGenre = "",
}: {
  items: Comic[];
  initialGenre?: string;
}) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState(initialGenre);

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return items.filter((comic) => {
      const matchesQuery =
        !normalizedQuery ||
        comic.title.toLowerCase().includes(normalizedQuery) ||
        comic.author.toLowerCase().includes(normalizedQuery);

      const matchesGenre =
        !genre || comic.genre.includes(genre);

      return matchesQuery && matchesGenre;
    });
  }, [items, query, genre]);

  const genres = Array.from(
    new Set(items.flatMap((comic) => comic.genre))
  ).sort();

  return (
    <main className="catalog-section">
      <div className="eyebrow">DISCOVER</div>

      <h1>Search Manhua</h1>

      <SearchBar value={query} onChange={setQuery} />

      <div className="genre-list">
        <button
          className={genre === "" ? "genre active" : "genre"}
          onClick={() => setGenre("")}
        >
          All
        </button>

        {genres.map((item) => (
          <button
            key={item}
            className={genre === item ? "genre active" : "genre"}
            onClick={() => setGenre(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="muted-text">
        {results.length} titles found
      </p>

      <ComicGrid items={results} />
    </main>
  );
}
