
import MangaUpdatesSearch from "@/components/admin/MangaUpdatesSearch";
import CatalogSources from "@/components/admin/CatalogSources";
import { connection } from "next/server";
import { getAdminUser } from "@/lib/providers/admin";

export const instant = false;

export default async function AdminPage() {
  await connection();

  const admin = await getAdminUser();

  if (!admin) {
    return (
      <main className="simple-page">
        <h1>Access denied</h1>
        <p>Administrator access is required to access this page.</p>
      </main>
    );
  }

  return (
    <main className="simple-page">
      <h1>Admin dashboard</h1>
      <p>Manage your manhua catalog and metadata sources.</p>

      <CatalogSources />

      <MangaUpdatesSearch />
    </main>
  );
}
