export type ContentSource = { name: string; termsUrl: string; authorized: boolean };
// Register only publishers/providers that explicitly authorize the intended display or embedding.
export const approvedSources: ContentSource[] = [];
