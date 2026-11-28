import AdminTop from "@/components/admin/AdminTop";
import EventsAdmin from "@/components/admin/EventsAdmin";

export const dynamic = "force-dynamic";

export default function AdminEventsPage() {
  return (
    <>
      <AdminTop title="活动管理" />
      <div className="admin-body"><EventsAdmin /></div>
    </>
  );
}
