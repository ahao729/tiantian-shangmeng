import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import AdminSide from "@/components/admin/AdminSide";
import { currentUser } from "@/lib/auth";

export const metadata = { title: "运营后台 | 天天商盟" };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  if (!user || user.role !== "admin") {
    redirect("/login?next=/admin");
  }
  return (
    <div className="admin">
      <AdminSide />
      <div>{children}</div>
    </div>
  );
}
