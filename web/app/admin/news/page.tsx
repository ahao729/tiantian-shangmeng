import AdminTop from "@/components/admin/AdminTop";
import NewsAdmin from "@/components/admin/NewsAdmin";

export const dynamic = "force-dynamic";

export default function AdminNewsPage() {
  return (
    <>
      <AdminTop title="资讯管理" />
      <div className="admin-body">
        <NewsAdmin />
      </div>
    </>
  );
}
