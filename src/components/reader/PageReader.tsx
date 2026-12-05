"use client";
import { useState } from "react";
export default function PageReader({ pages }: { pages: string[] }) {
  const [index, setIndex] = useState(0);
  if (!pages.length) return <p>No authorized pages have been added yet.</p>;
  return <div className="page-reader">
    <img src={pages[index]} alt={`Page ${index + 1}`} />
    <div className="reader-controls">
      <button disabled={index === 0} onClick={() => setIndex((n) => n - 1)}>← Previous</button>
      <span>{index + 1} / {pages.length}</span>
      <button disabled={index === pages.length - 1} onClick={() => setIndex((n) => n + 1)}>Next →</button>
    </div>
  </div>;
}
