import Link from "next/link";
import type { Chapter } from "@/types/comic";

export default function ChapterList({ slug, chapters }: { slug: string; chapters: Chapter[] }) {
  return <div className="chapter-list">{chapters.map((chapter) =>
    <Link className="chapter-row" href={`/read/${slug}/${chapter.number}`} key={chapter.number}>
      <span>{chapter.title}</span><span>Read chapter →</span>
    </Link>
  )}</div>;
}
