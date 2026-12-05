
"use client";

import { useMemo, useState } from "react";
import type { Comic } from "@/types/comic";
import ComicGrid from "@/components/comic/ComicGrid";
import SearchBar from "@/components/search/SearchBar";

export default function HomeCatalog({
  items,
  genres,
}: {
  items: Comic[];
  genres: string[];
}) {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");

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
            <div className="eyebrow">FIND YOUR NEXT STORY</div>
            <h2>
              Explore the <span>Library</span>
            </h2>
            <p>Discover stories worth staying up all night for.</p>
          </div>

          <SearchBar value={search} onChange={setSearch} />
        </div>

        <div className="genre-list">
          <button
            className={genre === "All" ? "genre active" : "genre"}
            onClick={() => setGenre("All")}
          >
            All
          </button>

          {genres.map((g) => (
            <button
              key={g}
              className={genre === g ? "genre active" : "genre"}
              onClick={() => setGenre(g)}
            >
              {g}
            </button>
          ))}
        </div>

        <ComicGrid items={filtered} />
      </section>
    </>
  );
}
