
import "server-only";

import { registerProviderAdapter } from "@/lib/providers/adapters/registry";
import { mangaUpdatesAdapter } from "@/lib/providers/adapters/mangaupdates";

registerProviderAdapter(mangaUpdatesAdapter);

export {
  getProviderAdapter,
  getRegisteredProviderKeys,
} from "@/lib/providers/adapters/registry";
