import ComicGrid from "@/components/comic/ComicGrid";
import { comics } from "@/data/comics";
export default function LatestPage() {
  const sorted = [...comics].sort((a,b) => a.latestUpdated.localeCompare(b.latestUpdated));
  return <main className="catalog-section"><div className="eyebrow">FRESH FROM THE LIBRARY</div><h1>Latest updates</h1><p className="muted-text">Demo update ordering. Connect authorized release feeds to show real updates.</p><ComicGrid items={sorted} /></main>;
}
