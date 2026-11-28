import AdminTop from "@/components/admin/AdminTop";
import CoursesAdmin from "@/components/admin/CoursesAdmin";

export const dynamic = "force-dynamic";

export default function AdminCoursesPage() {
  return (
    <>
      <AdminTop title="课程管理" />
      <div className="admin-body">
        <CoursesAdmin />
      </div>
    </>
  );
}
