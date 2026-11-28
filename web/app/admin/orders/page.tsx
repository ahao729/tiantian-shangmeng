import AdminTop from "@/components/admin/AdminTop";
import OrdersAdmin from "@/components/admin/OrdersAdmin";

export const dynamic = "force-dynamic";

export default function AdminOrdersPage() {
  return (
    <>
      <AdminTop title="订单管理" />
      <div className="admin-body">
        <OrdersAdmin />
      </div>
    </>
  );
}
