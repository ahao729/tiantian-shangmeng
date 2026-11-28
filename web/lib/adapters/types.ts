import type { NewsBlock } from "../data";

export type UserRow = {
  id: string;
  phone: string;
  name: string;
  company: string;
  role: string;
  level: number;
  status: string;
  expiry: string;
};

export type MemberRow = {
  id: string;
  short: string;
  name: string;
  industry: string;
  city: string;
  desc: string;
  contact: string;
  phone: string;
  level: number;
  status: string;
  expiry: string;
};

export type ApplicationRow = {
  id: string;
  company: string;
  industry: string;
  level: number;
  contact: string;
  phone: string;
  submitted: string;
  status: string;
};

export type CourseRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  teacher: string;
  duration: string;
  location: string;
  date: string;
  price: number;
  seats: number;
  enrolled: number;
  status: string;
  cover: number;
  excerpt: string;
  cover_url?: string;
};

export type ArticleRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  author: string;
  views: number;
  excerpt: string;
  featured: number;
  status: string;
  tags: string[];
  blocks: NewsBlock[];
  cover_url?: string;
};

export type LeadRow = {
  id: string;
  company: string;
  contact: string;
  phone: string;
  need: string;
  message: string;
  status: string;
  created_at: string;
};

export type OrderRow = {
  id: string;
  user_id: string;
  type: "course" | "membership" | string;
  ref: string;
  title: string;
  amount: number;
  status: string;
  created_at: string;
  paid_at: string | null;
  user_name?: string;
  user_phone?: string;
};

export type SmsCodeRow = {
  id: string;
  phone: string;
  code_hash: string;
  expires_at: number;
  used: number;
  attempts: number;
  created_at: string;
};

export type EventRow = {
  id: string;
  title: string;
  type: string;
  date: string;
  location: string;
  capacity: number;
  enrolled: number;
  status: string;
  description: string;
  cover_url?: string | null;
};

export type EnrollmentRow = {
  id: string;
  user_id: string;
  course_slug: string;
  order_id: string;
  created_at: string;
  title?: string;
  date?: string;
  duration?: string;
  price?: number;
};

export interface Repo {
  findUserByPhone(phone: string): Promise<(UserRow & { password: string }) | null>;
  createUser(input: { phone: string; password: string; name: string; company?: string }): Promise<UserRow>;
  getUserById(id: string): Promise<UserRow | null>;
  createSession(userId: string): Promise<{ token: string; expires: number }>;
  getSessionUser(token: string | undefined): Promise<UserRow | null>;
  deleteSession(token: string | undefined): Promise<void>;

  listMembers(opts?: { industry?: string; q?: string }): Promise<MemberRow[]>;
  createMember(input: Record<string, unknown>): Promise<MemberRow>;
  updateMember(id: string, patch: Record<string, unknown>): Promise<boolean>;
  deleteMember(id: string): Promise<void>;

  listApplications(status?: string): Promise<ApplicationRow[]>;
  updateApplication(id: string, status: string): Promise<void>;

  listCourses(category?: string): Promise<CourseRow[]>;
  updateCourse(id: string, patch: Record<string, unknown>): Promise<boolean>;

  listArticles(category?: string, q?: string): Promise<ArticleRow[]>;
  updateArticle(id: string, patch: Record<string, unknown>): Promise<boolean>;
  getArticleBySlug(slug: string): Promise<ArticleRow | null>;

  createLead(input: Record<string, unknown>): Promise<string>;
  listLeads(): Promise<LeadRow[]>;

  createOrder(input: { userId: string; type: string; ref: string; title: string; amount: number }): Promise<OrderRow>;
  getOrder(id: string): Promise<OrderRow | null>;
  listOrders(opts?: { userId?: string; status?: string }): Promise<OrderRow[]>;
  payOrder(id: string): Promise<{ ok: boolean; error?: string }>;
  cancelOrder(id: string): Promise<boolean>;
  refundOrder(id: string): Promise<boolean>;
  listEnrollments(userId: string): Promise<EnrollmentRow[]>;

  saveSmsCode(input: { phone: string; codeHash: string; expiresAt: number }): Promise<void>;
  latestSmsCode(phone: string): Promise<SmsCodeRow | null>;
  markSmsUsed(id: string): Promise<void>;
  bumpSmsAttempts(id: string): Promise<number>;
  countSmsSince(phone: string, sinceMs: number): Promise<number>;

  listEvents(): Promise<EventRow[]>;
  createEvent(input: Record<string, unknown>): Promise<EventRow>;
  updateEvent(id: string, patch: Record<string, unknown>): Promise<boolean>;
  deleteEvent(id: string): Promise<void>;

  updateLead(id: string, patch: Record<string, unknown>): Promise<boolean>;
  getSettings(): Promise<Record<string, string>>;
  saveSettings(patch: Record<string, string>): Promise<void>;
  updateUserPassword(id: string, passwordHash: string): Promise<void>;
  updateUserProfile(id: string, patch: { name?: string; company?: string }): Promise<void>;
}

export const MEMBER_FIELDS = ["short", "name", "industry", "city", "desc", "contact", "phone", "level", "status", "expiry"];
export const EVENT_FIELDS = ["title", "type", "date", "location", "capacity", "enrolled", "status", "description", "cover_url"];

export const COURSE_FIELDS = ["title", "category", "teacher", "duration", "location", "date", "price", "seats", "enrolled", "status", "cover", "cover_url", "excerpt"];
export const ARTICLE_FIELDS = ["title", "category", "date", "author", "excerpt", "status", "featured", "cover_url"];

export function buildUpdate(table: string, allowed: string[], patch: Record<string, unknown>, id: string) {
  const keys = Object.keys(patch).filter((k) => allowed.includes(k));
  if (keys.length === 0) return null;
  const sets = keys.map((k, i) => `"${k}" = $${i + 1}`).join(", ");
  return {
    text: `UPDATE ${table} SET ${sets} WHERE id = $${keys.length + 1}`,
    values: [...keys.map((k) => patch[k]), id] as unknown[],
  };
}
