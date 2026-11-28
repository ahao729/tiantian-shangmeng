import AdminTop from "@/components/admin/AdminTop";
import LeadsAdmin from "@/components/admin/LeadsAdmin";

export const dynamic = "force-dynamic";

export default function AdminLeadsPage() {
  return (
    <>
      <AdminTop title="咨询线索" />
      <div className="admin-body"><LeadsAdmin /></div>
    </>
  );
}
