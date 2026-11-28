import AdminTop from "@/components/admin/AdminTop";
import MembersAdmin from "@/components/admin/MembersAdmin";

export const dynamic = "force-dynamic";

export default function AdminMembersPage() {
  return (
    <>
      <AdminTop title="会员管理" />
      <div className="admin-body">
        <MembersAdmin />
      </div>
    </>
  );
}
