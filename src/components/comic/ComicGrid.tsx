import type { Comic } from "@/types/comic";
import ComicCard from "./ComicCard";

export default function ComicGrid({ items }: { items: Comic[] }) {
  if (!items.length) return <p className="empty-state">No titles found. Try another search or genre.</p>;
  return <div className="comic-grid">{items.map((comic) => <ComicCard key={comic.id} comic={comic} />)}</div>;
}
