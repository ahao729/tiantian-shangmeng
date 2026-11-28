import { hashPassword } from "../password";
import { members, adminMembers, applications, courses, articles } from "../data";

export function seedUsers() {
  return [
    { phone: "13800000000", password: hashPassword("admin123"), name: "平台管理员", company: "天天商盟", role: "admin", level: 3, status: "正常", expiry: "2099-12-31" },
    { phone: "13900000000", password: hashPassword("member123"), name: "邢昊天", company: "智造未来科技", role: "member", level: 2, status: "正常", expiry: "2027-06-30" },
  ];
}

export function seedMembers() {
  const admin = new Map(adminMembers.map((m) => [m.company, m]));
  return members.map((m) => {
    const a = admin.get(m.name);
    return {
      ...m,
      contact: a?.contact ?? "—",
      phone: a?.phone ?? "—",
      status: a?.status ?? "正常",
      expiry: a?.expiry ?? "2027-06-30",
    };
  });
}

export const seedApplicationsData = () => applications;

export const seedCoursesData = () => courses.map((c, i) => ({ ...c, sort: i }));

export const seedArticlesData = () => articles.map((a) => ({ ...a, status: "已发布" as const }));
