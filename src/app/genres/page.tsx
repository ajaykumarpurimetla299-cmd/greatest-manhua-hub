
import Link from "next/link";
import { getPublishedComics } from "@/lib/catalog/comics";

export const instant = false;

export default async function GenresPage() {
  const comics = await getPublishedComics();

  const genres = Array.from(
    new Set(comics.flatMap((comic) => comic.genre))
  ).sort();

  return (
    <main className="catalog-section">
      <div className="eyebrow">EXPLORE BY CATEGORY</div>

      <h1>Genres</h1>

      {genres.length === 0 ? (
        <p className="empty-state">
          No genres are available yet.
        </p>
      ) : (
        <div className="genre-directory">
          {genres.map((genre) => (
            <Link
              key={genre}
              href={`/search?genre=${encodeURIComponent(genre)}`}
            >
              {genre} →
            </Link>
          ))}
        </div>
      )}

      <p className="muted-text">
        Explore published titles by genre.
      </p>
    </main>
  );
}
