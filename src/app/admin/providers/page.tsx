
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getAdminUser } from "@/lib/providers/admin";
import ProviderManager from "@/components/admin/ProviderManager";

export const instant = false;

export default async function AdminProvidersPage() {
  await connection();

  const admin = await getAdminUser();

  if (!admin) {
    redirect("/login");
  }

  return <ProviderManager />;
}
