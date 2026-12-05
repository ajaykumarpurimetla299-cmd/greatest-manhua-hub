
"use client";

import { useState } from "react";
import VerticalReader from "./VerticalReader";

type ReaderPage = {
  pageNumber: number;
  imageUrl: string;
};

type ReaderProps = {
  title: string;
  chapter: number;
  chapterTitle: string | null;
  languageName: string;
  pages: ReaderPage[];
};

function AdPlaceholder({ position }: { position: string }) {
  return (
    <div
      className="reader-ad-slot"
      role="complementary"
      aria-label="Advertisement placeholder"
    >
      <span className="reader-ad-label">ADVERTISEMENT</span>
      <strong>{position}</strong>
      <small>Advertisement space reserved</small>
    </div>
  );
}

export default function Reader({
  title,
  chapter,
  chapterTitle,
  languageName,
  pages,
}: ReaderProps) {
  const [mode, setMode] = useState<"vertical" | "pages">("vertical");
  const [page, setPage] = useState(0);

  const totalPages = pages.length;
  const currentPage = pages[page];

  return (
    <section className="reader-shell">
      <div className="reader-toolbar">
        <div>
          <strong>
            {title} — Chapter {chapter}
          </strong>

          {chapterTitle && <p>{chapterTitle}</p>}

          <small>Language: {languageName}</small>
        </div>

        <div>
          <button
            onClick={() => setMode("vertical")}
            className={mode === "vertical" ? "reader-active" : ""}
          >
            Vertical
          </button>

          <button
            onClick={() => setMode("pages")}
            className={mode === "pages" ? "reader-active" : ""}
          >
            Page by page
          </button>
        </div>
      </div>

      <AdPlaceholder position="Reader top banner" />

      {totalPages > 0 ? (
        mode === "vertical" ? (
          <VerticalReader
            pages={pages.map((item) => item.imageUrl)}
          />
        ) : (
          <div className="page-reader">
            {currentPage && (
              <img
                className="sample-page"
                src={currentPage.imageUrl}
                alt={`Chapter ${chapter}, page ${currentPage.pageNumber}`}
              />
            )}

            <div className="reader-controls">
              <button
                disabled={page === 0}
                onClick={() => setPage((current) => current - 1)}
              >
                ← Previous
              </button>

              <span>
                Page {page + 1} / {totalPages}
              </span>

              <button
                disabled={page === totalPages - 1}
                onClick={() => setPage((current) => current + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="sample-page">
          No chapter images have been uploaded for this chapter yet.
        </div>
      )}

      <AdPlaceholder position="Reader bottom banner" />

      <p className="reader-note">
        Reading in {languageName}
      </p>
    </section>
  );
}
