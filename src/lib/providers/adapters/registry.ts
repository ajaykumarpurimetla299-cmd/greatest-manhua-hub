
import "server-only";

import type { ProviderAdapter } from "@/lib/providers/adapters/types";

const adapters = new Map<string, ProviderAdapter>();

export function registerProviderAdapter(adapter: ProviderAdapter): void {
  const key = adapter.providerKey.trim().toLowerCase();

  if (!key) {
    throw new Error("Provider adapter key is required.");
  }

  if (adapters.has(key)) {
    throw new Error(`Provider adapter already registered: ${key}`);
  }

  adapters.set(key, adapter);
}

export function getProviderAdapter(
  providerKey: string
): ProviderAdapter | null {
  return adapters.get(providerKey.trim().toLowerCase()) ?? null;
}

export function getRegisteredProviderKeys(): string[] {
  return Array.from(adapters.keys());
}
