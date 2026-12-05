
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getAdminUser } from "@/lib/providers/admin";
import PermissionManager from "@/components/admin/PermissionManager";

export const instant = false;

export default async function AdminPermissionsPage() {
  await connection();

  const admin = await getAdminUser();

  if (!admin) {
    redirect("/login");
  }

  return <PermissionManager />;
}
