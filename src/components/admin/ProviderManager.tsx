
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

type Provider = {
  id: string;
  provider_key: string;
  display_name: string;
  provider_type: string;
  base_url: string | null;
  terms_url: string | null;
  is_enabled: boolean;
  created_at: string;
};

type ProvidersResponse = {
  providers?: Provider[];
  error?: string;
};

type ProviderActionResponse = {
  error?: string;
  message?: string;
  provider?: {
    id: string;
    key?: string;
    displayName?: string;
    kind?: string;
    enabled: boolean;
  };
};

const providerTypes = [
  { value: "publisher_api", label: "Publisher API" },
  { value: "creator", label: "Independent creator" },
  { value: "licensed_catalog", label: "Licensed catalog" },
  { value: "manual_upload", label: "Manual upload" },
  { value: "other", label: "Other" },
];

export default function ProviderManager() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [key, setKey] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [kind, setKind] = useState("creator");
  const [baseUrl, setBaseUrl] = useState("");
  const [termsUrl, setTermsUrl] = useState("");

  const loadProviders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/providers", {
        cache: "no-store",
      });

      const result = (await response.json()) as ProvidersResponse;

      if (!response.ok) {
        throw new Error(result.error || "Unable to load providers.");
      }

      setProviders(result.providers || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load providers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProviders();
  }, [loadProviders]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/providers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          key,
          displayName,
          kind,
          baseUrl: baseUrl || undefined,
          termsUrl: termsUrl || undefined,
        }),
      });

      const result = (await response.json()) as ProviderActionResponse;

      if (!response.ok) {
        throw new Error(result.error || "Provider registration failed.");
      }

      setMessage(
        "Provider registered successfully. It is disabled by default."
      );

      setKey("");
      setDisplayName("");
      setKind("creator");
      setBaseUrl("");
      setTermsUrl("");

      await loadProviders();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Provider registration failed."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleProvider(provider: Provider) {
    const nextEnabled = !provider.is_enabled;

    if (
      !nextEnabled &&
      !window.confirm(
        `Are you sure you want to disable ${provider.display_name}?`
      )
    ) {
      return;
    }

    setUpdatingId(provider.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/providers", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          providerId: provider.id,
          enabled: nextEnabled,
        }),
      });

      const result = (await response.json()) as ProviderActionResponse;

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to update provider status."
        );
      }

      setMessage(result.message || "Provider status updated.");

      await loadProviders();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update provider status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#090711] px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
            Greatest Manhua Hub
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">
            Provider Management
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-400">
            Register authorized publishers, licensed catalogs and independent
            creators. New providers remain disabled until reviewed.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="h-fit rounded-2xl border border-white/10 bg-[#12101d] p-6">
            <h2 className="text-xl font-semibold">Register a provider</h2>
            <p className="mt-2 text-sm text-gray-400">
              Add a source that has authorized Greatest Manhua Hub to use its
              content.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Provider key
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={60}
                  pattern="[A-Za-z0-9-]+"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  placeholder="example-publisher"
                  className="w-full rounded-lg border border-white/10 bg-[#090711] px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Use lowercase letters, numbers and hyphens.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Provider name
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder="Publisher or creator name"
                  className="w-full rounded-lg border border-white/10 bg-[#090711] px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Provider type
                </label>
                <select
                  value={kind}
                  onChange={(event) => setKind(event.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#090711] px-4 py-3 text-sm outline-none focus:border-purple-500"
                >
                  {providerTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Provider website
                </label>
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(event) => setBaseUrl(event.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-lg border border-white/10 bg-[#090711] px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Terms or license URL
                </label>
                <input
                  type="url"
                  value={termsUrl}
                  onChange={(event) => setTermsUrl(event.target.value)}
                  placeholder="https://example.com/terms"
                  className="w-full rounded-lg border border-white/10 bg-[#090711] px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300"
                >
                  {error}
                </p>
              )}

              {message && (
                <p
                  role="status"
                  className="rounded-lg bg-green-500/10 p-3 text-sm text-green-300"
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-purple-600 px-4 py-3 font-semibold transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Registering..." : "Register provider"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#12101d] p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">
                  Registered providers
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  Your connected content sources.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void loadProviders()}
                disabled={loading}
                className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
              >
                Refresh
              </button>
            </div>

            <div className="mt-6">
              {loading ? (
                <p className="py-8 text-center text-sm text-gray-400">
                  Loading providers...
                </p>
              ) : providers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center">
                  <p className="font-medium text-gray-300">
                    No providers registered yet
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    Register your first authorized provider using the form.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {providers.map((provider) => (
                    <article
                      key={provider.id}
                      className="rounded-xl border border-white/10 bg-[#090711] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold">
                            {provider.display_name}
                          </h3>
                          <p className="mt-1 text-xs text-gray-500">
                            {provider.provider_key}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            provider.is_enabled
                              ? "bg-green-500/10 text-green-300"
                              : "bg-yellow-500/10 text-yellow-300"
                          }`}
                        >
                          {provider.is_enabled ? "Enabled" : "Disabled"}
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-gray-400">
                        {providerTypes.find(
                          (type) => type.value === provider.provider_type
                        )?.label || provider.provider_type}
                      </p>

                      {provider.base_url && (
                        <p className="mt-2 break-all text-xs text-gray-500">
                          Website: {provider.base_url}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-gray-500">
                        Registered{" "}
                        {new Date(provider.created_at).toLocaleDateString()}
                      </p>

                      <div className="mt-4 border-t border-white/10 pt-4">
                        <button
                          type="button"
                          onClick={() => void handleToggleProvider(provider)}
                          disabled={updatingId !== null || loading}
                          className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            provider.is_enabled
                              ? "border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                              : "bg-purple-600 text-white hover:bg-purple-500"
                          }`}
                        >
                          {updatingId === provider.id
                            ? "Updating..."
                            : provider.is_enabled
                              ? "Disable provider"
                              : "Enable provider"}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
