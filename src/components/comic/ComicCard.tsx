
import Link from "next/link";
import type { Comic } from "@/types/comic";

export default function ComicCard({ comic }: { comic: Comic }) {
  return (
    <Link
      href={`/manhua/${comic.slug}`}
      className="comic-card"
    >
      <div className={`comic-cover ${comic.coverClass}`}>
        {comic.coverUrl ? (
          <img
            className="comic-cover-image"
            src={comic.coverUrl}
            alt={`${comic.title} cover`}
            loading="lazy"
          />
        ) : (
          <div className="cover-decoration">✦</div>
        )}

        <span className="comic-tag">MANHUA</span>

        <div className="cover-title">{comic.title}</div>

        <div className="cover-subtitle">
          GREATEST MANHUA HUB
        </div>
      </div>

      <div className="comic-info">
        <div className="comic-category">
          {comic.genre.length > 0
            ? comic.genre.join(" · ")
            : "Uncategorized"}
        </div>

        <h3>{comic.title}</h3>

        <div className="comic-meta">
          <span>Chapter {comic.chapters}</span>

          <span className="status">
            <i />
            {comic.status}
          </span>
        </div>
      </div>
    </Link>
  );
}
