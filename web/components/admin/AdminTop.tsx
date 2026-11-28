import LogoutButton from "@/components/LogoutButton";
import { currentUser } from "@/lib/auth";

export default async function AdminTop({ title }: { title: string }) {
  const user = await currentUser();
  const initial = (user?.name || "管").slice(0, 1);
  return (
    <div className="admin-top">
      <h1>{title}</h1>
      <div className="admin-user">
        <span>{user?.name ?? "管理员"}{user?.role === "admin" ? " · 管理员" : ""}</span>
        <span className="av">{initial}</span>
        <LogoutButton />
      </div>
    </div>
  );
}
