
"use client";

import { useEffect, useState } from "react";

type CatalogSource = {
  id: string;
  provider_key: string;
  display_name: string;
  website_url: string | null;
  api_url: string | null;
  terms_url: string | null;
  metadata_permission: string;
  cover_permission: string;
  chapter_permission: string;
  ads_permission: string;
  attribution_text: string | null;
  enabled: boolean;
  last_checked_at: string | null;
};

type SourcesResponse = {
  sources?: CatalogSource[];
  error?: string;
};

function PermissionStatus({ value }: { value: string }) {
  const normalized = value.toLowerCase();

  const styles: Record<string, string> = {
    approved: "bg-emerald-900/50 text-emerald-300",
    denied: "bg-red-900/50 text-red-300",
    pending: "bg-amber-900/50 text-amber-300",
    unknown: "bg-gray-800 text-gray-300",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
        styles[normalized] ?? "bg-gray-800 text-gray-300"
      }`}
    >
      {value || "unknown"}
    </span>
  );
}

export default function CatalogSources() {
  const [sources, setSources] = useState<CatalogSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSources() {
      try {
        const response = await fetch(
          "/api/admin/permissions/catalog?type=sources",
          { cache: "no-store" }
        );

        const data = (await response.json()) as SourcesResponse;

        if (!response.ok) {
          throw new Error(data.error || "Unable to load catalog sources.");
        }

        setSources(data.sources ?? []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load catalog sources."
        );
      } finally {
        setLoading(false);
      }
    }

    loadSources();
  }, []);

  return (
    <section className="mt-10 space-y-5">
      <div>
        <h2 className="text-2xl font-semibold">
          Catalog Sources & Permissions
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Review provider permissions before importing or publishing
          external content.
        </p>
      </div>

      {loading && (
        <p className="text-sm text-gray-400">
          Loading catalog sources...
        </p>
      )}

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      {!loading && !error && sources.length === 0 && (
        <p className="text-sm text-gray-400">
          No catalog sources are registered.
        </p>
      )}

      <div className="space-y-4">
        {sources.map((source) => (
          <article
            key={source.id}
            className="rounded-xl border border-gray-700 bg-gray-900 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {source.display_name}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Provider: {source.provider_key}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  source.enabled
                    ? "bg-emerald-900/50 text-emerald-300"
                    : "bg-gray-800 text-gray-300"
                }`}
              >
                {source.enabled ? "Enabled" : "Disabled"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="mb-2 text-xs text-gray-400">Metadata</p>
                <PermissionStatus value={source.metadata_permission} />
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-400">Cover Images</p>
                <PermissionStatus value={source.cover_permission} />
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-400">Chapters</p>
                <PermissionStatus value={source.chapter_permission} />
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-400">Advertising</p>
                <PermissionStatus value={source.ads_permission} />
              </div>
            </div>

            {source.attribution_text && (
              <p className="mt-5 text-xs text-gray-400">
                Attribution: {source.attribution_text}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              {source.website_url && (
                <a
                  href={source.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-400 hover:underline"
                >
                  Website
                </a>
              )}

              {source.terms_url && (
                <a
                  href={source.terms_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-400 hover:underline"
                >
                  API Documentation / Terms
                </a>
              )}
            </div>

            <p className="mt-4 text-xs text-gray-500">
              Last checked:{" "}
              {source.last_checked_at
                ? new Date(source.last_checked_at).toLocaleString()
                : "Never"}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
