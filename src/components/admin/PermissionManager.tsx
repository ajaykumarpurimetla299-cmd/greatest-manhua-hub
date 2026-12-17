
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

type Provider = {
  id: string;
  display_name: string;
  is_enabled: boolean;
};

type Comic = {
  id: string;
  title: string;
  slug: string;
};

type Language = {
  id: string;
  comic_id: string;
  language_name: string;
  language_code: string;
};

type Chapter = {
  id: string;
  comic_id: string;
  comic_language_id: string;
  chapter_number: number;
  title: string | null;
};

type Permission = {
  id: string;
  permission_scope: string;
  permission_status: string;
  created_at: string;
  content_providers: { display_name: string } | null;
  comics: { title: string } | null;
  comic_languages: { language_name: string } | null;
  chapters: { chapter_number: number; title: string | null } | null;
};

type ProvidersResponse = {
  providers?: Provider[];
  error?: string;
};

type ComicsResponse = {
  comics?: Comic[];
  error?: string;
};

type LanguagesResponse = {
  languages?: Language[];
  error?: string;
};

type ChaptersResponse = {
  chapters?: Chapter[];
  error?: string;
};

type PermissionsResponse = {
  permissions?: Permission[];
  error?: string;
};

type ApiResponse = {
  error?: string;
};

const initialFlags = {
  canDisplayMetadata: true,
  canDisplayCover: false,
  canDisplayChapters: false,
  canDisplayImages: false,
  canCacheImages: false,
  canRedistribute: false,
};

const statusOptions = [
  "pending",
  "approved",
  "rejected",
  "revoked",
  "expired",
] as const;

export default function PermissionManager() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [comics, setComics] = useState<Comic[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);

  const [providerId, setProviderId] = useState("");
  const [comicId, setComicId] = useState("");
  const [scope, setScope] = useState("comic");
  const [languageId, setLanguageId] = useState("");
  const [chapterId, setChapterId] = useState("");

  const [flags, setFlags] = useState(initialFlags);
  const [attributionText, setAttributionText] = useState("");
  const [licenseUrl, setLicenseUrl] = useState("");
  const [territories, setTerritories] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedLanguages = languages.filter(
    (language) => language.comic_id === comicId
  );

  const selectedChapters = chapters.filter(
    (chapter) =>
      chapter.comic_id === comicId &&
      chapter.comic_language_id === languageId
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        providerResponse,
        comicResponse,
        languageResponse,
        chapterResponse,
        permissionResponse,
      ] = await Promise.all([
        fetch("/api/admin/providers", { cache: "no-store" }),
        fetch("/api/admin/permissions/catalog?type=comics", {
          cache: "no-store",
        }),
        fetch("/api/admin/permissions/catalog?type=languages", {
          cache: "no-store",
        }),
        fetch("/api/admin/permissions/catalog?type=chapters", {
          cache: "no-store",
        }),
        fetch("/api/admin/permissions", { cache: "no-store" }),
      ]);

      const results = (await Promise.all([
        providerResponse.json(),
        comicResponse.json(),
        languageResponse.json(),
        chapterResponse.json(),
        permissionResponse.json(),
      ])) as [
        ProvidersResponse,
        ComicsResponse,
        LanguagesResponse,
        ChaptersResponse,
        PermissionsResponse
      ];

      const responses = [
        providerResponse,
        comicResponse,
        languageResponse,
        chapterResponse,
        permissionResponse,
      ];

      for (let i = 0; i < responses.length; i++) {
        if (!responses[i].ok) {
          throw new Error(
            results[i].error || "Unable to load permission data."
          );
        }
      }

      setProviders(
        (results[0].providers || []).filter(
          (provider) => provider.is_enabled
        )
      );
      setComics(results[1].comics || []);
      setLanguages(results[2].languages || []);
      setChapters(results[3].chapters || []);
      setPermissions(results[4].permissions || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load permission data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function updateFlag(name: keyof typeof initialFlags, value: boolean) {
    setFlags((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId,
          comicId,
          scope,
          languageId: scope === "comic" ? undefined : languageId,
          chapterId: scope === "chapter" ? chapterId : undefined,
          status: "pending",
          ...flags,
          attributionText,
          licenseUrl,
          territories: territories
            ? territories
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean)
            : [],
          validFrom: validFrom || undefined,
          validUntil: validUntil || undefined,
          notes,
        }),
      });

      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        throw new Error(result.error || "Unable to create permission.");
      }

      setMessage("Permission request created with Pending status.");

      setProviderId("");
      setComicId("");
      setScope("comic");
      setLanguageId("");
      setChapterId("");
      setFlags(initialFlags);
      setAttributionText("");
      setLicenseUrl("");
      setTerritories("");
      setValidFrom("");
      setValidUntil("");
      setNotes("");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create permission."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(
    permission: Permission,
    status: (typeof statusOptions)[number]
  ) {
    if (!window.confirm(`Change this permission status to "${status}"?`)) {
      return;
    }

    setUpdatingId(permission.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/permissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          permissionId: permission.id,
          status,
        }),
      });

      const result = (await response.json()) as ApiResponse;

      if (!response.ok) {
        throw new Error(result.error || "Unable to update permission.");
      }

      setMessage("Permission status updated successfully.");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update permission."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const fieldClass =
    "w-full rounded-lg border border-white/10 bg-[#090711] px-4 py-3 text-sm text-white outline-none focus:border-purple-500";

  const labelClass = "mb-2 block text-sm text-gray-300";

  return (
    <main className="min-h-screen bg-[#090711] px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
            Greatest Manhua Hub
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">
            Content Permissions
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-400">
            Manage publisher licenses, creator authorization and content
            distribution permissions. New permission requests require approval.
          </p>
        </header>

        {error && (
          <p
            role="alert"
            className="mb-5 rounded-lg bg-red-500/10 p-4 text-sm text-red-300"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="mb-5 rounded-lg bg-green-500/10 p-4 text-sm text-green-300"
          >
            {message}
          </p>
        )}

        <section className="mb-8 rounded-2xl border border-white/10 bg-[#12101d] p-6">
          <h2 className="text-xl font-semibold">Create permission request</h2>
          <p className="mt-2 text-sm text-gray-400">
            Select the authorized provider and the exact content covered by its
            license.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Content provider</label>
                <select
                  required
                  value={providerId}
                  onChange={(e) => setProviderId(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Select an enabled provider</option>
                  {providers.map((provider) => (
                    <option key={provider.id} value={provider.id}>
                      {provider.display_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Manhua</label>
                <select
                  required
                  value={comicId}
                  onChange={(e) => {
                    setComicId(e.target.value);
                    setLanguageId("");
                    setChapterId("");
                  }}
                  className={fieldClass}
                >
                  <option value="">Select a manhua</option>
                  {comics.map((comic) => (
                    <option key={comic.id} value={comic.id}>
                      {comic.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Permission scope</label>
                <select
                  value={scope}
                  onChange={(e) => {
                    setScope(e.target.value);
                    setLanguageId("");
                    setChapterId("");
                  }}
                  className={fieldClass}
                >
                  <option value="comic">Entire manhua</option>
                  <option value="language">Specific language</option>
                  <option value="chapter">Specific chapter</option>
                </select>
              </div>

              {scope !== "comic" && (
                <div>
                  <label className={labelClass}>Language edition</label>
                  <select
                    required
                    value={languageId}
                    onChange={(e) => {
                      setLanguageId(e.target.value);
                      setChapterId("");
                    }}
                    className={fieldClass}
                  >
                    <option value="">Select a language</option>
                    {selectedLanguages.map((language) => (
                      <option key={language.id} value={language.id}>
                        {language.language_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {scope === "chapter" && (
                <div>
                  <label className={labelClass}>Chapter</label>
                  <select
                    required
                    value={chapterId}
                    onChange={(e) => setChapterId(e.target.value)}
                    className={fieldClass}
                  >
                    <option value="">Select a chapter</option>
                    {selectedChapters.map((chapter) => (
                      <option key={chapter.id} value={chapter.id}>
                        Chapter {chapter.chapter_number}
                        {chapter.title ? ` - ${chapter.title}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="border-t border-white/10 pt-5">
              <h3 className="font-semibold">Authorized content usage</h3>
              <p className="mt-1 text-xs text-gray-500">
                Enable only the activities explicitly covered by the license.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    ["canDisplayMetadata", "Display metadata"],
                    ["canDisplayCover", "Display cover"],
                    ["canDisplayChapters", "Display chapters"],
                    ["canDisplayImages", "Display chapter images"],
                    ["canCacheImages", "Cache chapter images"],
                    ["canRedistribute", "Redistribute content"],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#090711] p-3 text-sm text-gray-300"
                  >
                    <input
                      type="checkbox"
                      checked={flags[key]}
                      onChange={(e) => updateFlag(key, e.target.checked)}
                      className="h-4 w-4 accent-purple-500"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Attribution text</label>
                <input
                  value={attributionText}
                  onChange={(e) => setAttributionText(e.target.value)}
                  placeholder="Credit or copyright notice"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>License URL</label>
                <input
                  type="url"
                  value={licenseUrl}
                  onChange={(e) => setLicenseUrl(e.target.value)}
                  placeholder="https://example.com/license"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>Territories</label>
                <input
                  value={territories}
                  onChange={(e) => setTerritories(e.target.value)}
                  placeholder="Worldwide, India, Indonesia"
                  className={fieldClass}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Separate multiple territories with commas.
                </p>
              </div>

              <div>
                <label className={labelClass}>Additional notes</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Internal licensing notes"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>Permission starts</label>
                <input
                  type="datetime-local"
                  value={validFrom}
                  onChange={(e) => setValidFrom(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>Permission expires</label>
                <input
                  type="datetime-local"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm text-yellow-200">
              New permissions are saved as Pending. Content must not be
              published or distributed until authorization is verified and
              approved.
            </div>

            <button
              type="submit"
              disabled={saving || loading}
              className="w-full rounded-lg bg-purple-600 px-5 py-3 font-semibold transition hover:bg-purple-500 disabled:opacity-50 sm:w-auto"
            >
              {saving ? "Saving..." : "Create permission request"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#12101d] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Permission records</h2>
              <p className="mt-1 text-sm text-gray-400">
                Review and manage existing authorization records.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/5 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="py-10 text-center text-sm text-gray-400">
              Loading permissions...
            </p>
          ) : permissions.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-400">
              No permission records found.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {permissions.map((permission) => (
                <article
                  key={permission.id}
                  className="rounded-xl border border-white/10 bg-[#090711] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {permission.comics?.title || "Unknown manhua"}
                      </h3>
                      <p className="mt-1 text-sm text-gray-400">
                        Provider:{" "}
                        {permission.content_providers?.display_name ||
                          "Unknown"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Scope: {permission.permission_scope}
                        {permission.comic_languages
                          ? ` · ${permission.comic_languages.language_name}`
                          : ""}
                        {permission.chapters
                          ? ` · Chapter ${permission.chapters.chapter_number}`
                          : ""}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        permission.permission_status === "approved"
                          ? "bg-green-500/10 text-green-300"
                          : permission.permission_status === "rejected" ||
                              permission.permission_status === "revoked"
                            ? "bg-red-500/10 text-red-300"
                            : "bg-yellow-500/10 text-yellow-300"
                      }`}
                    >
                      {permission.permission_status}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-gray-500">
                    Created{" "}
                    {new Date(permission.created_at).toLocaleString()}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {statusOptions
                      .filter(
                        (status) =>
                          status !== permission.permission_status
                      )
                      .map((status) => (
                        <button
                          key={status}
                          type="button"
                          disabled={updatingId !== null}
                          onClick={() =>
                            void handleStatusChange(permission, status)
                          }
                          className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 hover:border-purple-500 hover:text-white disabled:opacity-50"
                        >
                          {updatingId === permission.id
                            ? "Updating..."
                            : `Set ${status}`}
                        </button>
                      ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
