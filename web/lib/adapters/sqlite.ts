import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { hashPassword } from "../password";
import { seedUsers, seedMembers, seedApplicationsData, seedCoursesData, seedArticlesData } from "./seed";
import { getPlan, addMonths, today } from "../plans";
import { databaseUrl } from "../db-url";
import {
  type Repo,
  type UserRow,
  type MemberRow,
  type ApplicationRow,
  type CourseRow,
  type ArticleRow,
  type LeadRow,
  type OrderRow,
  type EnrollmentRow,
  type EventRow,
  type SmsCodeRow,
  MEMBER_FIELDS,
  EVENT_FIELDS,
  COURSE_FIELDS,
  ARTICLE_FIELDS,
} from "./types";

let _db: any = null;
let DatabaseSyncCtor: any = null;

/** 延迟加载 node:sqlite：仅在使用 SQLite 时才会 require，Postgres 模式下完全不会触发 */
function getDatabaseSync() {
  if (!DatabaseSyncCtor) {
    DatabaseSyncCtor = createRequire(import.meta.url)("node:sqlite").DatabaseSync;
  }
  return DatabaseSyncCtor;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, phone TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
  name TEXT, company TEXT, role TEXT NOT NULL DEFAULT 'member',
  level INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL DEFAULT '正常',
  expiry TEXT, created_at TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY, short TEXT, name TEXT NOT NULL, industry TEXT, city TEXT, desc TEXT,
  contact TEXT, phone TEXT, level INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT '正常', expiry TEXT
);
CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY, company TEXT NOT NULL, industry TEXT, level INTEGER NOT NULL DEFAULT 1,
  contact TEXT, phone TEXT, submitted TEXT, status TEXT NOT NULL DEFAULT '待审核'
);
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, category TEXT, teacher TEXT,
  duration TEXT, location TEXT, date TEXT, price INTEGER, seats INTEGER, enrolled INTEGER,
  status TEXT NOT NULL DEFAULT '已上架', cover INTEGER DEFAULT 1, excerpt TEXT, cover_url TEXT
);
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, category TEXT, date TEXT,
  author TEXT, views INTEGER DEFAULT 0, excerpt TEXT, featured INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT '已发布', tags TEXT, blocks TEXT, cover_url TEXT
);
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY, company TEXT, contact TEXT, phone TEXT, need TEXT, message TEXT,
  status TEXT NOT NULL DEFAULT '待跟进', created_at TEXT
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, type TEXT NOT NULL, ref TEXT NOT NULL,
  title TEXT NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL DEFAULT '待支付',
  created_at TEXT NOT NULL, paid_at TEXT
);
CREATE TABLE IF NOT EXISTS sms_codes (
  id TEXT PRIMARY KEY, phone TEXT NOT NULL, code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL, used INTEGER DEFAULT 0, attempts INTEGER DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, type TEXT, date TEXT, location TEXT,
  capacity INTEGER DEFAULT 0, enrolled INTEGER DEFAULT 0, status TEXT NOT NULL DEFAULT '报名中',
  description TEXT, cover_url TEXT
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, course_slug TEXT NOT NULL,
  order_id TEXT NOT NULL, created_at TEXT NOT NULL
);
`;

function db(): any {
  if (_db) return _db;
  // Serverless（如 Vercel）文件系统只读，未配置 Postgres 时降级到 /tmp（仅本实例有效，不持久）
  const dir = process.env.VERCEL && !databaseUrl()
    ? path.join("/tmp", "tt-sqlite")
    : path.join(process.cwd(), "data");
  if (process.env.VERCEL && !databaseUrl()) {
    console.warn("[db] Vercel 环境未配置 DATABASE_URL，已降级为临时 SQLite（数据不会持久化）");
  }
  fs.mkdirSync(dir, { recursive: true });
  const d = new (getDatabaseSync())(path.join(dir, "app.db"));
  d.exec("PRAGMA journal_mode = WAL;");
  d.exec(SCHEMA);
  for (const sql of [
    "ALTER TABLE courses ADD COLUMN cover_url TEXT",
    "ALTER TABLE articles ADD COLUMN cover_url TEXT",
    "ALTER TABLE leads ADD COLUMN note TEXT",
    "ALTER TABLE events ADD COLUMN cover_url TEXT",
  ]) {
    try { d.exec(sql); } catch { /* 已存在 */ }
  }
  seed(d);
  ensureDemoAccounts(d);
  _db = d;
  return d;
}

function count(d: any, table: string): number {
  const row = d.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get() as { c: number };
  return Number(row?.c ?? 0);
}

function seed(d: any) {
  if (count(d, "users") === 0) {
    const ins = d.prepare("INSERT INTO users (id, phone, password, name, company, role, level, status, expiry, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)");
    for (const u of seedUsers()) ins.run(randomUUID(), u.phone, u.password, u.name, u.company, u.role, u.level, u.status, u.expiry, new Date().toISOString());
  }
  if (count(d, "members") === 0) {
    const ins = d.prepare("INSERT INTO members (id, short, name, industry, city, desc, contact, phone, level, status, expiry) VALUES (?,?,?,?,?,?,?,?,?,?,?)");
    for (const m of seedMembers()) ins.run(m.id, m.short, m.name, m.industry, m.city, m.desc, m.contact, m.phone, m.level, m.status, m.expiry);
  }
  if (count(d, "applications") === 0) {
    const ins = d.prepare("INSERT INTO applications (id, company, industry, level, contact, phone, submitted, status) VALUES (?,?,?,?,?,?,?,?)");
    for (const a of seedApplicationsData()) ins.run(a.id, a.company, a.industry, a.level, a.contact, a.phone, a.submitted, a.status);
  }
  if (count(d, "courses") === 0) {
    const ins = d.prepare("INSERT INTO courses (id, slug, title, category, teacher, duration, location, date, price, seats, enrolled, status, cover, excerpt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
    for (const c of seedCoursesData()) ins.run(c.slug, c.slug, c.title, c.category, c.teacher, c.duration, c.location, c.date, c.price, c.seats, c.enrolled, c.status, c.cover, c.excerpt);
  }
  if (count(d, "articles") === 0) {
    const ins = d.prepare("INSERT INTO articles (id, slug, title, category, date, author, views, excerpt, featured, status, tags, blocks) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");
    for (const a of seedArticlesData()) ins.run(a.slug, a.slug, a.title, a.category, a.date, a.author, a.views, a.excerpt, a.featured ? 1 : 0, a.status, JSON.stringify(a.tags), JSON.stringify(a.blocks));
  }
  if (count(d, "events") === 0) {
    const ins = d.prepare("INSERT INTO events (id, title, type, date, location, capacity, enrolled, status, description) VALUES (?,?,?,?,?,?,?,?,?)");
    ins.run("E1", "企业家沙龙（第 13 期）", "沙龙", "2026.12.18", "广州 · 天河", 40, 26, "报名中", "聚焦资源破局与抱团发展，企业家面对面交流对接。");
    ins.run("E2", "万企汇资源对接会（东莞专场）", "对接会", "2026.12.05", "东莞", 60, 58, "已结束", "智能制造专场，20 余家企业现场展示与对接。");
    ins.run("E3", "天天商盟年度峰会", "峰会", "2027.01.16", "广州 · 白云", 300, 0, "草稿", "年度会员大会与资源盛典，正在筹备中。");
  }
  if (count(d, "leads") === 0) {
    const ins = d.prepare("INSERT INTO leads (id, company, contact, phone, need, message, status, created_at, note) VALUES (?,?,?,?,?,?,?,?,?)");
    ins.run("L1", "某科技公司", "张先生", "13700000001", "组织咨询", "想了解组织诊断服务", "待跟进", "2026-11-28T10:00:00Z", "");
    ins.run("L2", "某连锁品牌", "李女士", "13800000002", "企业内训", "门店管理内训，约 120 人", "跟进中", "2026-11-27T14:30:00Z", "已发送方案初稿");
    ins.run("L3", "某制造集团", "王先生", "13900000003", "商学院搭建", "集团商学院搭建咨询", "已签约", "2026-11-25T09:20:00Z", "已签约，12 月启动");
  }
  if (count(d, "orders") === 0) {
    const u = d.prepare("SELECT id FROM users WHERE phone = ?").get("13900000000") as { id: string } | undefined;
    if (u) {
      const now = Date.now();
      const o1 = "O2026001";
      const o2 = "O2026002";
      const insO = d.prepare("INSERT INTO orders (id, user_id, type, ref, title, amount, status, created_at, paid_at) VALUES (?,?,?,?,?,?,?,?,?)");
      insO.run(o1, u.id, "course", "growth-camp", "企业增长战略训练营", 3980, "已支付", new Date(now - 86400000).toISOString(), new Date(now - 86400000).toISOString());
      insO.run(o2, u.id, "membership", "council", "理事单位年费（12 个月）", 6800, "已支付", new Date(now - 3 * 86400000).toISOString(), new Date(now - 3 * 86400000).toISOString());
      d.prepare("INSERT INTO enrollments (id, user_id, course_slug, order_id, created_at) VALUES (?,?,?,?,?)")
        .run("E2026001", u.id, "growth-camp", o1, new Date(now - 86400000).toISOString());
    }
  }
}


/** 演示账号密码兜底：每次启动校正密码，避免历史数据/短信注册导致演示账号无法登录 */
function ensureDemoAccounts(d: any) {
  const stmt = d.prepare(
    "INSERT INTO users (id, phone, password, name, company, role, level, status, expiry, created_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(phone) DO UPDATE SET password = excluded.password, role = excluded.role"
  );
  for (const u of seedUsers()) {
    stmt.run(randomUUID(), u.phone, u.password, u.name, u.company, u.role, u.level, u.status, u.expiry, new Date().toISOString());
  }
}

function userRow(row: Record<string, unknown>): UserRow {
  return {
    id: String(row.id), phone: String(row.phone), name: String(row.name ?? ""),
    company: String(row.company ?? ""), role: String(row.role ?? "member"),
    level: Number(row.level ?? 1), status: String(row.status ?? "正常"), expiry: String(row.expiry ?? ""),
  };
}

export const sqliteRepo: Repo = {
  async findUserByPhone(phone) {
    const row = db().prepare("SELECT * FROM users WHERE phone = ?").get(phone) as Record<string, unknown> | undefined;
    return row ? { ...userRow(row), password: String(row.password) } : null;
  },
  async createUser(input) {
    const id = randomUUID();
    db().prepare("INSERT INTO users (id, phone, password, name, company, role, level, status, expiry, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .run(id, input.phone, input.password, input.name, input.company ?? "", "member", 1, "正常", "2027-12-31", new Date().toISOString());
    return (await this.getUserById(id))!;
  },
  async getUserById(id) {
    const row = db().prepare("SELECT id, phone, name, company, role, level, status, expiry FROM users WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    return row ? userRow(row) : null;
  },
  async createSession(userId) {
    const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
    const expires = Date.now() + 7 * 24 * 3600 * 1000;
    db().prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?,?,?)").run(token, userId, expires);
    return { token, expires };
  },
  async getSessionUser(token) {
    if (!token) return null;
    const s = db().prepare("SELECT user_id, expires_at FROM sessions WHERE token = ?").get(token) as { user_id: string; expires_at: number } | undefined;
    if (!s || Number(s.expires_at) < Date.now()) return null;
    return this.getUserById(s.user_id);
  },
  async deleteSession(token) {
    if (!token) return;
    db().prepare("DELETE FROM sessions WHERE token = ?").run(token);
  },

  async listMembers(opts = {}) {
    let rows = db().prepare("SELECT * FROM members ORDER BY level DESC, name").all() as Record<string, unknown>[];
    if (opts.industry && opts.industry !== "全部行业") rows = rows.filter((m) => m.industry === opts.industry);
    if (opts.q) {
      const q = opts.q;
      rows = rows.filter((m) => String(m.name).includes(q) || String(m.desc ?? "").includes(q) || String(m.industry ?? "").includes(q));
    }
    return rows as unknown as MemberRow[];
  },
  async createMember(input) {
    const id = "m" + Date.now().toString(36);
    db().prepare("INSERT INTO members (id, short, name, industry, city, desc, contact, phone, level, status, expiry) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
      .run(id, String(input.short ?? String(input.name ?? "会").slice(0, 2)), String(input.name ?? "未命名企业"),
        String(input.industry ?? "其他"), String(input.city ?? "广州"), String(input.desc ?? ""),
        String(input.contact ?? "—"), String(input.phone ?? "—"), Number(input.level ?? 1),
        String(input.status ?? "正常"), String(input.expiry ?? "2027-12-31"));
    return db().prepare("SELECT * FROM members WHERE id = ?").get(id) as unknown as MemberRow;
  },
  async updateMember(id, patch) {
    const keys = Object.keys(patch).filter((k) => MEMBER_FIELDS.includes(k));
    if (keys.length === 0) return false;
    db().prepare(`UPDATE members SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`).run(...keys.map((k) => patch[k] as never), id);
    return true;
  },
  async deleteMember(id) {
    db().prepare("DELETE FROM members WHERE id = ?").run(id);
  },

  async listApplications(status) {
    const rows = db().prepare("SELECT * FROM applications ORDER BY submitted DESC").all() as Record<string, unknown>[];
    return (status ? rows.filter((a) => a.status === status) : rows) as unknown as ApplicationRow[];
  },
  async updateApplication(id, status) {
    db().prepare("UPDATE applications SET status = ? WHERE id = ?").run(status, id);
    if (status === "已通过") {
      const a = db().prepare("SELECT * FROM applications WHERE id = ?").get(id) as Record<string, unknown> | undefined;
      if (a && !db().prepare("SELECT id FROM members WHERE name = ?").get(String(a.company))) {
        await this.createMember({
          name: a.company, short: String(a.company).slice(0, 2), industry: a.industry, city: "广州",
          desc: `${a.company} 于 ${a.submitted} 提交入会申请并通过审核。`,
          contact: a.contact, phone: a.phone, level: a.level, status: "正常", expiry: "2027-12-31",
        });
      }
    }
  },

  async listCourses(category) {
    const rows = db().prepare("SELECT * FROM courses ORDER BY rowid").all() as Record<string, unknown>[];
    return (category && category !== "全部课程" ? rows.filter((c) => c.category === category) : rows) as unknown as CourseRow[];
  },
  async updateCourse(id, patch) {
    const keys = Object.keys(patch).filter((k) => COURSE_FIELDS.includes(k));
    if (keys.length === 0) return false;
    db().prepare(`UPDATE courses SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`).run(...keys.map((k) => patch[k] as never), id);
    return true;
  },

  async listArticles(category, q) {
    let rows = db().prepare("SELECT * FROM articles ORDER BY date DESC").all() as Record<string, unknown>[];
    if (category && category !== "全部") rows = rows.filter((a) => a.category === category);
    if (q) rows = rows.filter((a) => String(a.title).includes(q) || String(a.excerpt ?? "").includes(q));
    return rows.map((r) => ({ ...r, tags: JSON.parse(String(r.tags ?? "[]")), blocks: JSON.parse(String(r.blocks ?? "[]")) })) as unknown as ArticleRow[];
  },
  async updateArticle(id, patch) {
    const keys = Object.keys(patch).filter((k) => ARTICLE_FIELDS.includes(k));
    if (keys.length === 0) return false;
    db().prepare(`UPDATE articles SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`).run(...keys.map((k) => patch[k] as never), id);
    return true;
  },
  async getArticleBySlug(slug) {
    const row = db().prepare("SELECT * FROM articles WHERE slug = ?").get(slug) as Record<string, unknown> | undefined;
    if (!row) return null;
    return { ...row, tags: JSON.parse(String(row.tags ?? "[]")), blocks: JSON.parse(String(row.blocks ?? "[]")) } as unknown as ArticleRow;
  },

  async createLead(input) {
    const id = randomUUID();
    db().prepare("INSERT INTO leads (id, company, contact, phone, need, message, status, created_at) VALUES (?,?,?,?,?,?,?,?)")
      .run(id, String(input.company ?? ""), String(input.contact ?? ""), String(input.phone ?? ""), String(input.need ?? ""), String(input.message ?? ""), "待跟进", new Date().toISOString());
    return id;
  },
  async listLeads() {
    return db().prepare("SELECT * FROM leads ORDER BY created_at DESC").all() as unknown as LeadRow[];
  },

  async createOrder(input) {
    const id = "O" + Date.now().toString(36).toUpperCase();
    db().prepare("INSERT INTO orders (id, user_id, type, ref, title, amount, status, created_at, paid_at) VALUES (?,?,?,?,?,?,?,?,NULL)")
      .run(id, input.userId, input.type, input.ref, input.title, input.amount, "待支付", new Date().toISOString());
    return db().prepare("SELECT * FROM orders WHERE id = ?").get(id) as unknown as OrderRow;
  },
  async getOrder(id) {
    const row = db().prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined;
    return row ?? null;
  },
  async listOrders(opts = {}) {
    let rows = db().prepare("SELECT o.*, u.name AS user_name, u.phone AS user_phone FROM orders o LEFT JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC").all() as OrderRow[];
    if (opts.userId) rows = rows.filter((o) => o.user_id === opts.userId);
    if (opts.status && opts.status !== "全部") rows = rows.filter((o) => o.status === opts.status);
    return rows;
  },
  async payOrder(id) {
    const d = db();
    const order = d.prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined;
    if (!order) return { ok: false, error: "订单不存在" };
    if (order.status !== "待支付") return { ok: false, error: "订单状态不可支付" };
    const now = new Date().toISOString();
    d.exec("BEGIN");
    try {
      d.prepare("UPDATE orders SET status = '已支付', paid_at = ? WHERE id = ?").run(now, id);
      if (order.type === "course") {
        const exists = d.prepare("SELECT id FROM enrollments WHERE order_id = ?").get(id);
        if (!exists) d.prepare("INSERT INTO enrollments (id, user_id, course_slug, order_id, created_at) VALUES (?,?,?,?,?)").run(randomUUID(), order.user_id, order.ref, id, now);
        d.prepare("UPDATE courses SET enrolled = COALESCE(enrolled,0) + 1 WHERE slug = ?").run(order.ref);
      } else if (order.type === "membership") {
        const plan = getPlan(order.ref);
        if (plan) {
          const u = d.prepare("SELECT level, expiry FROM users WHERE id = ?").get(order.user_id) as { level: number; expiry: string } | undefined;
          const base = u?.expiry && String(u.expiry) >= today() ? String(u.expiry) : today();
          d.prepare("UPDATE users SET level = ?, expiry = ?, status = '正常' WHERE id = ?").run(plan.level, addMonths(base, plan.months), order.user_id);
        }
      }
      d.exec("COMMIT");
      return { ok: true };
    } catch {
      d.exec("ROLLBACK");
      return { ok: false, error: "支付失败" };
    }
  },
  async cancelOrder(id) {
    const r = db().prepare("UPDATE orders SET status = '已取消' WHERE id = ? AND status = '待支付'").run(id);
    return Number(r.changes) > 0;
  },
  async refundOrder(id) {
    const r = db().prepare("UPDATE orders SET status = '已退款' WHERE id = ? AND status = '已支付'").run(id);
    return Number(r.changes) > 0;
  },
  async listEnrollments(userId) {
    return db().prepare(
      "SELECT e.*, c.title, c.date, c.duration, c.price FROM enrollments e LEFT JOIN courses c ON c.slug = e.course_slug WHERE e.user_id = ? ORDER BY e.created_at DESC"
    ).all(userId) as unknown as EnrollmentRow[];
  },

  async saveSmsCode({ phone, codeHash, expiresAt }) {
    db().prepare("INSERT INTO sms_codes (id, phone, code_hash, expires_at, used, attempts, created_at) VALUES (?,?,?,?,0,0,?)")
      .run(randomUUID(), phone, codeHash, expiresAt, new Date().toISOString());
  },
  async latestSmsCode(phone) {
    const row = db().prepare("SELECT * FROM sms_codes WHERE phone = ? ORDER BY created_at DESC LIMIT 1").get(phone) as Record<string, unknown> | undefined;
    if (!row) return null;
    return { ...row, expires_at: Number(row.expires_at), used: Number(row.used), attempts: Number(row.attempts) } as unknown as SmsCodeRow;
  },
  async markSmsUsed(id) {
    db().prepare("UPDATE sms_codes SET used = 1 WHERE id = ?").run(id);
  },
  async bumpSmsAttempts(id) {
    db().prepare("UPDATE sms_codes SET attempts = attempts + 1 WHERE id = ?").run(id);
    const r = db().prepare("SELECT attempts FROM sms_codes WHERE id = ?").get(id) as { attempts: number } | undefined;
    return Number(r?.attempts ?? 0);
  },
  async countSmsSince(phone, sinceMs) {
    const rows = db().prepare("SELECT created_at FROM sms_codes WHERE phone = ?").all(phone) as { created_at: string }[];
    return rows.filter((r) => new Date(r.created_at).getTime() >= sinceMs).length;
  },

  async listEvents() {
    return db().prepare("SELECT * FROM events ORDER BY date").all() as unknown as EventRow[];
  },
  async createEvent(input) {
    const id = "E" + Date.now().toString(36);
    db().prepare("INSERT INTO events (id, title, type, date, location, capacity, enrolled, status, description, cover_url) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .run(id, String(input.title ?? "未命名活动"), String(input.type ?? "沙龙"), String(input.date ?? ""),
        String(input.location ?? ""), Number(input.capacity ?? 0), Number(input.enrolled ?? 0),
        String(input.status ?? "报名中"), String(input.description ?? ""), (input.cover_url as string) ?? null);
    return db().prepare("SELECT * FROM events WHERE id = ?").get(id) as unknown as EventRow;
  },
  async updateEvent(id, patch) {
    const keys = Object.keys(patch).filter((k) => EVENT_FIELDS.includes(k));
    if (keys.length === 0) return false;
    db().prepare(`UPDATE events SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`).run(...keys.map((k) => patch[k] as never), id);
    return true;
  },
  async deleteEvent(id) {
    db().prepare("DELETE FROM events WHERE id = ?").run(id);
  },

  async updateLead(id, patch) {
    const keys = Object.keys(patch).filter((k) => ["status", "note"].includes(k));
    if (keys.length === 0) return false;
    db().prepare(`UPDATE leads SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`).run(...keys.map((k) => patch[k] as never), id);
    return true;
  },
  async getSettings() {
    const rows = db().prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  },
  async saveSettings(patch) {
    const stmt = db().prepare("INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
    for (const [k, v] of Object.entries(patch)) stmt.run(k, String(v));
  },
  async updateUserPassword(id, passwordHash) {
    db().prepare("UPDATE users SET password = ? WHERE id = ?").run(passwordHash, id);
  },
  async updateUserProfile(id, patch) {
    const keys = (Object.keys(patch) as ("name" | "company")[]).filter((k) => typeof patch[k] === "string");
    if (keys.length === 0) return;
    db().prepare(`UPDATE users SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`)
      .run(...keys.map((k) => patch[k] as string), id);
  },
};
