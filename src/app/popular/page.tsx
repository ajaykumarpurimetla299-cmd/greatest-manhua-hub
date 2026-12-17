
import ComicGrid from "@/components/comic/ComicGrid";
import { getPublishedComics } from "@/lib/catalog/comics";

export const instant = false;

export default async function PopularPage() {
  const comics = await getPublishedComics();

  return (
    <main className="catalog-section">
      <div className="eyebrow">EXPLORE THE LIBRARY</div>

      <h1>Recently Added</h1>

      <p className="muted-text">
        Discover the latest titles added to our catalog.
      </p>

      <ComicGrid items={comics} />
    </main>
  );
}
