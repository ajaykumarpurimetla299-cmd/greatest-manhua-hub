import Link from "next/link";
import type { Comic } from "@/types/comic";

export default function ComicCard({ comic }: { comic: Comic }) {
  return <Link href={`/manhua/${comic.slug}`} className="comic-card">
    <div className={`comic-cover ${comic.coverClass}`}>
      <span className="comic-tag">FEATURED</span>
      <div className="cover-decoration">✦</div>
      <div className="cover-title">{comic.title}</div>
      <div className="cover-subtitle">GREATEST MANHUA HUB</div>
    </div>
    <div className="comic-info">
      <div className="comic-category">{comic.genre.join(" · ")}</div>
      <h3>{comic.title}</h3>
      <div className="comic-meta"><span>Chapter {comic.chapters}</span><span className="status"><i />{comic.status}</span></div>
    </div>
  </Link>;
}
