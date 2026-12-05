import ComicGrid from "@/components/comic/ComicGrid";
import { comics } from "@/data/comics";
export default function PopularPage() {
  return <main className="catalog-section"><div className="eyebrow">READER FAVORITES</div><h1>Popular titles</h1><ComicGrid items={comics.slice(0, 6)} /></main>;
}
