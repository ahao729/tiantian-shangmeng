import AdminTop from "@/components/admin/AdminTop";
import SettingsForm from "@/components/admin/SettingsForm";
import { getSettings, mode } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const s = await getSettings();

  return (
    <>
      <AdminTop title="系统设置" />
      <div className="admin-body">
        <SettingsForm
          initial={{
            site_name: s.site_name ?? "天天商盟",
            slogan: s.slogan ?? "心向商海，行稳致远",
            phone: s.phone ?? "400-000-0000",
            email: s.email ?? "business@tiantianshangmeng.cn",
            icp: s.icp ?? "待备案",
          }}
        />

        <div className="panel">
          <div className="panel-head"><h2>运行环境</h2><span className="form-hint">只读</span></div>
          <div className="kv">
            <div><span>数据库</span><b>{mode}</b></div>
            <div><span>Node</span><b>{process.version}</b></div>
            <div><span>运行模式</span><b>{process.env.NODE_ENV}</b></div>
            <div><span>托管环境</span><b>{process.env.VERCEL ? "Vercel" : "自建"}</b></div>
            <div><span>短信通道</span><b>{process.env.SMS_PROVIDER || "mock"}</b></div>
            <div><span>对象存储</span><b>{process.env.S3_BUCKET || process.env.AWS_BUCKET_NAME ? "S3" : "本地"}</b></div>
          </div>
        </div>
      </div>
    </>
  );
}
