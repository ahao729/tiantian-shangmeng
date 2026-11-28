import AdminTop from "@/components/admin/AdminTop";
import ApplicationsAdmin from "@/components/admin/ApplicationsAdmin";

export const dynamic = "force-dynamic";

export default function AdminApplicationsPage() {
  return (
    <>
      <AdminTop title="入会审核" />
      <div className="admin-body">
        <ApplicationsAdmin />
      </div>
    </>
  );
}
