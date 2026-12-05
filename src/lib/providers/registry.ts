
import "server-only";

import type { ProviderAdapter } from "./types";

const providers = new Map<string, ProviderAdapter>();

export function registerProvider(provider: ProviderAdapter) {
  if (providers.has(provider.key)) {
    throw new Error(
      `Provider "${provider.key}" is already registered.`
    );
  }

  providers.set(provider.key, provider);
}

export function getProvider(
  key: string
): ProviderAdapter | undefined {
  return providers.get(key);
}

export function getRegisteredProviders(): ProviderAdapter[] {
  return Array.from(providers.values());
}
