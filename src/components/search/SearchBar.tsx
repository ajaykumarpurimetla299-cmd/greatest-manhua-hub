"use client";
export default function SearchBar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <div className="search-box"><span>⌕</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Search comics..." aria-label="Search comics" /></div>;
}
