"use client";
export default function VerticalReader({ pages }: { pages: string[] }) {
  return <div className="vertical-pages">{pages.map((src, index) => <img key={`${src}-${index}`} src={src} alt={`Chapter page ${index + 1}`} />)}</div>;
}
