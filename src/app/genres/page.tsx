import Link from "next/link";
import { genres } from "@/data/comics";
export default function GenresPage() {
  return <main className="catalog-section"><div className="eyebrow">EXPLORE BY CATEGORY</div><h1>Genres</h1><div className="genre-directory">{genres.map(g => <Link key={g} href={`/search?genre=${encodeURIComponent(g)}`}>{g} →</Link>)}</div><p className="muted-text">Genre filtering is available on the homepage catalog.</p></main>;
}
