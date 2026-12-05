"use client";
import { useMemo, useState } from "react";
import { comics } from "@/data/comics";
import ComicGrid from "@/components/comic/ComicGrid";
import SearchBar from "@/components/search/SearchBar";
export default function SearchPage() {
  const [q, setQ] = useState("");
  const results = useMemo(() => comics.filter(c => c.title.toLowerCase().includes(q.toLowerCase())), [q]);
  return <main className="catalog-section"><div className="eyebrow">DISCOVER</div><h1>Search comics</h1><SearchBar value={q} onChange={setQ} /><p className="muted-text">{results.length} demo titles found</p><ComicGrid items={results} /></main>;
}
