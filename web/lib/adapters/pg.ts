import { Pool, type PoolClient } from "pg";
import { randomUUID } from "node:crypto";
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
  buildUpdate,
} from "./types";

let _pool: Pool | null = null;
function pool(): Pool {
  if (!_pool) {
    _pool = new Pool({
      connectionString: databaseUrl(),
      // Serverless 场景：控制连接数并及时释放，避免占满 Neon 连接池
      max: Number(process.env.PG_POOL_MAX || 3),
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
      allowExitOnIdle: true,
    });
  }
  return _pool;
}

const DDL = `
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY, phone text UNIQUE NOT NULL, password text NOT NULL,
  name text, company text, role text NOT NULL DEFAULT 'member',
  level integer NOT NULL DEFAULT 1, status text NOT NULL DEFAULT '正常',
  expiry text, created_at text
);
CREATE TABLE IF NOT EXISTS sessions (
  token text PRIMARY KEY, user_id text NOT NULL, expires_at bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS members (
  id text PRIMARY KEY, short text, name text NOT NULL, industry text, city text, "desc" text,
  contact text, phone text, level integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT '正常', expiry text
);
CREATE TABLE IF NOT EXISTS applications (
  id text PRIMARY KEY, company text NOT NULL, industry text, level integer NOT NULL DEFAULT 1,
  contact text, phone text, submitted text, status text NOT NULL DEFAULT '待审核'
);
CREATE TABLE IF NOT EXISTS courses (
  id text PRIMARY KEY, slug text UNIQUE NOT NULL, title text NOT NULL, category text, teacher text,
  duration text, location text, date text, price integer, seats integer, enrolled integer,
  status text NOT NULL DEFAULT '已上架', cover integer DEFAULT 1, excerpt text, cover_url text, sort integer DEFAULT 0
);
CREATE TABLE IF NOT EXISTS articles (
  id text PRIMARY KEY, slug text UNIQUE NOT NULL, title text NOT NULL, category text, date text,
  author text, views integer DEFAULT 0, excerpt text, featured integer DEFAULT 0,
  status text NOT NULL DEFAULT '已发布', tags text, blocks text, cover_url text
);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS cover_url text;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS cover_url text;
CREATE TABLE IF NOT EXISTS leads (
  id text PRIMARY KEY, company text, contact text, phone text, need text, message text,
  status text NOT NULL DEFAULT '待跟进', created_at text
);
CREATE TABLE IF NOT EXISTS orders (
  id text PRIMARY KEY, user_id text NOT NULL, type text NOT NULL, ref text NOT NULL,
  title text NOT NULL, amount integer NOT NULL, status text NOT NULL DEFAULT '待支付',
  created_at text NOT NULL, paid_at text
);
CREATE TABLE IF NOT EXISTS sms_codes (
  id text PRIMARY KEY, phone text NOT NULL, code_hash text NOT NULL,
  expires_at bigint NOT NULL, used integer DEFAULT 0, attempts integer DEFAULT 0, created_at text NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
  id text PRIMARY KEY, title text NOT NULL, type text, date text, location text,
  capacity integer DEFAULT 0, enrolled integer DEFAULT 0, status text NOT NULL DEFAULT '报名中',
  description text, cover_url text
);
CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value text);
CREATE TABLE IF NOT EXISTS enrollments (
  id text PRIMARY KEY, user_id text NOT NULL, course_slug text NOT NULL,
  order_id text NOT NULL, created_at text NOT NULL
);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS note text;
ALTER TABLE events ADD COLUMN IF NOT EXISTS cover_url text;
`;



async function seedEvents(client: PoolClient): Promise<void> {
  const rows = [
    ["E1", "企业家沙龙（第 13 期）", "沙龙", "2026.12.18", "广州 · 天河", 40, 26, "报名中", "聚焦资源破局与抱团发展，企业家面对面交流对接。"],
    ["E2", "万企汇资源对接会（东莞专场）", "对接会", "2026.12.05", "东莞", 60, 58, "已结束", "智能制造专场，20 余家企业现场展示与对接。"],
    ["E3", "天天商盟年度峰会", "峰会", "2027.01.16", "广州 · 白云", 300, 0, "草稿", "年度会员大会与资源盛典，正在筹备中。"],
  ];
  for (const r of rows) {
    await client.query(
      "INSERT INTO events (id, title, type, date, location, capacity, enrolled, status, description) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING",
      r
    );
  }
}

async function seedLeads(client: PoolClient): Promise<void> {
  const rows = [
    ["L1", "某科技公司", "张先生", "13700000001", "组织咨询", "想了解组织诊断服务", "待跟进", "2026-11-28T10:00:00Z", ""],
    ["L2", "某连锁品牌", "李女士", "13800000002", "企业内训", "门店管理内训，约 120 人", "跟进中", "2026-11-27T14:30:00Z", "已发送方案初稿"],
    ["L3", "某制造集团", "王先生", "13900000003", "商学院搭建", "集团商学院搭建咨询", "已签约", "2026-11-25T09:20:00Z", "已签约，12 月启动"],
  ];
  for (const r of rows) {
    await client.query(
      "INSERT INTO leads (id, company, contact, phone, need, message, status, created_at, note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING",
      r
    );
  }
}

async function ensureDemoAccounts(): Promise<void> {
  for (const u of seedUsers()) {
    await pool().query(
      "INSERT INTO users (id, phone, password, name, company, role, level, status, expiry, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (phone) DO UPDATE SET password = EXCLUDED.password, role = EXCLUDED.role",
      [randomUUID(), u.phone, u.password, u.name, u.company, u.role, u.level, u.status, u.expiry, new Date().toISOString()]
    );
  }
}

async function seedOrders(client: PoolClient): Promise<void> {
  const memberUser = await client.query("SELECT id FROM users WHERE phone = $1", ["13900000000"]);
  if (!memberUser.rows[0]) return;
  const uid = memberUser.rows[0].id;
  const now = Date.now();
  await client.query("INSERT INTO orders (id,user_id,type,ref,title,amount,status,created_at,paid_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING",
    ["O2026001", uid, "course", "growth-camp", "企业增长战略训练营", 3980, "已支付", new Date(now - 86400000).toISOString(), new Date(now - 86400000).toISOString()]);
  await client.query("INSERT INTO orders (id,user_id,type,ref,title,amount,status,created_at,paid_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING",
    ["O2026002", uid, "membership", "council", "理事单位年费（12 个月）", 6800, "已支付", new Date(now - 3 * 86400000).toISOString(), new Date(now - 3 * 86400000).toISOString()]);
  await client.query("INSERT INTO enrollments (id,user_id,course_slug,order_id,created_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING",
    ["E2026001", uid, "growth-camp", "O2026001", new Date(now - 86400000).toISOString()]);
}

let readyPromise: Promise<void> | null = null;
function ready(): Promise<void> {
  if (!readyPromise) {
    readyPromise = init().catch((e) => {
      readyPromise = null;
      throw e;
    });
  }
  return readyPromise;
}

async function init(): Promise<void> {
  await pool().query(DDL);
  const u = await pool().query("SELECT COUNT(*)::int AS c FROM users");
  if (Number(u.rows[0].c) === 0) {
    await seed();
  }
  await ensureDemoAccounts();
  await fillIfEmpty("orders", seedOrders);
  await fillIfEmpty("events", seedEvents);
  await fillIfEmpty("leads", seedLeads);
}

async function fillIfEmpty(table: string, seeder: (c: PoolClient) => Promise<void>): Promise<void> {
  const r = await pool().query(`SELECT COUNT(*)::int AS c FROM ${table}`);
  if (Number(r.rows[0].c) > 0) return;
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    await seeder(client);
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK");
  } finally {
    client.release();
  }
}

async function seed(): Promise<void> {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (const u of seedUsers()) {
      await client.query(
        "INSERT INTO users (id, phone, password, name, company, role, level, status, expiry, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (phone) DO NOTHING",
        [randomUUID(), u.phone, u.password, u.name, u.company, u.role, u.level, u.status, u.expiry, new Date().toISOString()]
      );
    }
    for (const m of seedMembers()) {
      await client.query(
        "INSERT INTO members (id, short, name, industry, city, \"desc\", contact, phone, level, status, expiry) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING",
        [m.id, m.short, m.name, m.industry, m.city, m.desc, m.contact, m.phone, m.level, m.status, m.expiry]
      );
    }
    for (const a of seedApplicationsData()) {
      await client.query(
        "INSERT INTO applications (id, company, industry, level, contact, phone, submitted, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING",
        [a.id, a.company, a.industry, a.level, a.contact, a.phone, a.submitted, a.status]
      );
    }
    for (const c of seedCoursesData()) {
      await client.query(
        "INSERT INTO courses (id, slug, title, category, teacher, duration, location, date, price, seats, enrolled, status, cover, excerpt, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) ON CONFLICT (slug) DO NOTHING",
        [c.slug, c.slug, c.title, c.category, c.teacher, c.duration, c.location, c.date, c.price, c.seats, c.enrolled, c.status, c.cover, c.excerpt, c.sort]
      );
    }
    for (const a of seedArticlesData()) {
      await client.query(
        "INSERT INTO articles (id, slug, title, category, date, author, views, excerpt, featured, status, tags, blocks) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (slug) DO NOTHING",
        [a.slug, a.slug, a.title, a.category, a.date, a.author, a.views, a.excerpt, a.featured ? 1 : 0, a.status, JSON.stringify(a.tags), JSON.stringify(a.blocks)]
      );
    }
    await seedOrders(client);
    await seedEvents(client);
    await seedLeads(client);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

const parseJson = <T,>(v: unknown, fallback: T): T => {
  if (typeof v === "string") {
    try { return JSON.parse(v) as T; } catch { return fallback; }
  }
  return (v as T) ?? fallback;
};

const mapArticle = (r: Record<string, unknown>): ArticleRow => ({
  ...(r as unknown as ArticleRow),
  featured: Number(r.featured ?? 0),
  tags: parseJson<string[]>(r.tags, []),
  blocks: parseJson<ArticleRow["blocks"]>(r.blocks, []),
});

const mapUser = (r: Record<string, unknown>): UserRow => ({
  id: String(r.id), phone: String(r.phone), name: String(r.name ?? ""),
  company: String(r.company ?? ""), role: String(r.role ?? "member"),
  level: Number(r.level ?? 1), status: String(r.status ?? "正常"), expiry: String(r.expiry ?? ""),
});

export const pgRepo: Repo = {
  async findUserByPhone(phone) {
    await ready();
    const r = await pool().query("SELECT * FROM users WHERE phone = $1", [phone]);
    return r.rows[0] ? { ...mapUser(r.rows[0]), password: String(r.rows[0].password) } : null;
  },
  async createUser(input) {
    await ready();
    const id = randomUUID();
    await pool().query(
      "INSERT INTO users (id, phone, password, name, company, role, level, status, expiry, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
      [id, input.phone, input.password, input.name, input.company ?? "", "member", 1, "正常", "2027-12-31", new Date().toISOString()]
    );
    return (await this.getUserById(id))!;
  },
  async getUserById(id) {
    await ready();
    const r = await pool().query("SELECT id, phone, name, company, role, level, status, expiry FROM users WHERE id = $1", [id]);
    return r.rows[0] ? mapUser(r.rows[0]) : null;
  },
  async createSession(userId) {
    await ready();
    const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
    const expires = Date.now() + 7 * 24 * 3600 * 1000;
    await pool().query("INSERT INTO sessions (token, user_id, expires_at) VALUES ($1,$2,$3)", [token, userId, expires]);
    return { token, expires };
  },
  async getSessionUser(token) {
    if (!token) return null;
    await ready();
    const r = await pool().query(
      "SELECT u.id, u.phone, u.name, u.company, u.role, u.level, u.status, u.expiry FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = $1 AND s.expires_at > $2",
      [token, Date.now()]
    );
    return r.rows[0] ? mapUser(r.rows[0]) : null;
  },
  async deleteSession(token) {
    if (!token) return;
    await ready();
    await pool().query("DELETE FROM sessions WHERE token = $1", [token]);
  },

  async listMembers(opts = {}) {
    await ready();
    const industry = opts.industry && opts.industry !== "全部行业" ? opts.industry : "";
    const q = opts.q ?? "";
    const r = await pool().query(
      `SELECT * FROM members
       WHERE ($1 = '' OR industry = $1)
         AND ($2 = '' OR name ILIKE '%'||$2||'%' OR coalesce("desc",'') ILIKE '%'||$2||'%' OR coalesce(industry,'') ILIKE '%'||$2||'%')
       ORDER BY level DESC, name`,
      [industry, q]
    );
    return r.rows as MemberRow[];
  },
  async createMember(input) {
    await ready();
    const id = "m" + Date.now().toString(36);
    const r = await pool().query(
      "INSERT INTO members (id, short, name, industry, city, \"desc\", contact, phone, level, status, expiry) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *",
      [
        id,
        String(input.short ?? String(input.name ?? "会").slice(0, 2)),
        String(input.name ?? "未命名企业"),
        String(input.industry ?? "其他"),
        String(input.city ?? "广州"),
        String(input.desc ?? ""),
        String(input.contact ?? "—"),
        String(input.phone ?? "—"),
        Number(input.level ?? 1),
        String(input.status ?? "正常"),
        String(input.expiry ?? "2027-12-31"),
      ]
    );
    return r.rows[0] as MemberRow;
  },
  async updateMember(id, patch) {
    await ready();
    const q = buildUpdate("members", MEMBER_FIELDS, patch, id);
    if (!q) return false;
    await pool().query(q.text, q.values);
    return true;
  },
  async deleteMember(id) {
    await ready();
    await pool().query("DELETE FROM members WHERE id = $1", [id]);
  },

  async listApplications(status) {
    await ready();
    const r = status
      ? await pool().query("SELECT * FROM applications WHERE status = $1 ORDER BY submitted DESC", [status])
      : await pool().query("SELECT * FROM applications ORDER BY submitted DESC");
    return r.rows as ApplicationRow[];
  },
  async updateApplication(id, status) {
    await ready();
    await pool().query("UPDATE applications SET status = $1 WHERE id = $2", [status, id]);
    if (status === "已通过") {
      const a = await pool().query("SELECT * FROM applications WHERE id = $1", [id]);
      const row = a.rows[0];
      if (row) {
        const exists = await pool().query("SELECT id FROM members WHERE name = $1", [row.company]);
        if (exists.rows.length === 0) {
          await this.createMember({
            name: row.company, short: String(row.company).slice(0, 2), industry: row.industry, city: "广州",
            desc: `${row.company} 于 ${row.submitted} 提交入会申请并通过审核。`,
            contact: row.contact, phone: row.phone, level: row.level, status: "正常", expiry: "2027-12-31",
          });
        }
      }
    }
  },

  async listCourses(category) {
    await ready();
    const r = category && category !== "全部课程"
      ? await pool().query("SELECT * FROM courses WHERE category = $1 ORDER BY sort, id", [category])
      : await pool().query("SELECT * FROM courses ORDER BY sort, id");
    return r.rows as CourseRow[];
  },
  async updateCourse(id, patch) {
    await ready();
    const q = buildUpdate("courses", COURSE_FIELDS, patch, id);
    if (!q) return false;
    await pool().query(q.text, q.values);
    return true;
  },

  async listArticles(category, q) {
    await ready();
    const cat = category && category !== "全部" ? category : "";
    const kw = q ?? "";
    const r = await pool().query(
      `SELECT * FROM articles
       WHERE ($1 = '' OR category = $1)
         AND ($2 = '' OR title ILIKE '%'||$2||'%' OR coalesce(excerpt,'') ILIKE '%'||$2||'%')
       ORDER BY date DESC`,
      [cat, kw]
    );
    return r.rows.map((row) => mapArticle(row));
  },
  async updateArticle(id, patch) {
    await ready();
    const q = buildUpdate("articles", ARTICLE_FIELDS, patch, id);
    if (!q) return false;
    await pool().query(q.text, q.values);
    return true;
  },
  async getArticleBySlug(slug) {
    await ready();
    const r = await pool().query("SELECT * FROM articles WHERE slug = $1", [slug]);
    return r.rows[0] ? mapArticle(r.rows[0]) : null;
  },

  async createLead(input) {
    await ready();
    const id = randomUUID();
    await pool().query(
      "INSERT INTO leads (id, company, contact, phone, need, message, status, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
      [id, String(input.company ?? ""), String(input.contact ?? ""), String(input.phone ?? ""), String(input.need ?? ""), String(input.message ?? ""), "待跟进", new Date().toISOString()]
    );
    return id;
  },
  async listLeads() {
    await ready();
    const r = await pool().query("SELECT * FROM leads ORDER BY created_at DESC");
    return r.rows as LeadRow[];
  },

  async createOrder(input) {
    await ready();
    const id = "O" + Date.now().toString(36).toUpperCase();
    const r = await pool().query(
      "INSERT INTO orders (id, user_id, type, ref, title, amount, status, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
      [id, input.userId, input.type, input.ref, input.title, input.amount, "待支付", new Date().toISOString()]
    );
    return r.rows[0] as OrderRow;
  },
  async getOrder(id) {
    await ready();
    const r = await pool().query("SELECT * FROM orders WHERE id = $1", [id]);
    return (r.rows[0] as OrderRow) ?? null;
  },
  async listOrders(opts = {}) {
    await ready();
    const conds: string[] = [];
    const vals: unknown[] = [];
    if (opts.userId) { vals.push(opts.userId); conds.push(`o.user_id = $${vals.length}`); }
    if (opts.status && opts.status !== "全部") { vals.push(opts.status); conds.push(`o.status = $${vals.length}`); }
    const where = conds.length ? ` WHERE ${conds.join(" AND ")}` : "";
    const r = await pool().query(`SELECT o.*, u.name AS user_name, u.phone AS user_phone FROM orders o LEFT JOIN users u ON u.id = o.user_id${where} ORDER BY o.created_at DESC`, vals);
    return r.rows as OrderRow[];
  },
  async payOrder(id) {
    await ready();
    const client = await pool().connect();
    try {
      await client.query("BEGIN");
      const q = await client.query("SELECT * FROM orders WHERE id = $1 FOR UPDATE", [id]);
      const order = q.rows[0] as OrderRow | undefined;
      if (!order) { await client.query("ROLLBACK"); return { ok: false, error: "订单不存在" }; }
      if (order.status !== "待支付") { await client.query("ROLLBACK"); return { ok: false, error: "订单状态不可支付" }; }
      const now = new Date().toISOString();
      await client.query("UPDATE orders SET status = '已支付', paid_at = $1 WHERE id = $2", [now, id]);
      if (order.type === "course") {
        const ex = await client.query("SELECT id FROM enrollments WHERE order_id = $1", [id]);
        if (ex.rows.length === 0) {
          await client.query("INSERT INTO enrollments (id, user_id, course_slug, order_id, created_at) VALUES ($1,$2,$3,$4,$5)", [randomUUID(), order.user_id, order.ref, id, now]);
        }
        await client.query("UPDATE courses SET enrolled = COALESCE(enrolled,0) + 1 WHERE slug = $1", [order.ref]);
      } else if (order.type === "membership") {
        const plan = getPlan(String(order.ref));
        if (plan) {
          const u = await client.query("SELECT level, expiry FROM users WHERE id = $1", [order.user_id]);
          const cur = u.rows[0];
          const base = cur?.expiry && String(cur.expiry) >= today() ? String(cur.expiry) : today();
          await client.query("UPDATE users SET level = $1, expiry = $2, status = '正常' WHERE id = $3", [plan.level, addMonths(base, plan.months), order.user_id]);
        }
      }
      await client.query("COMMIT");
      return { ok: true };
    } catch {
      await client.query("ROLLBACK");
      return { ok: false, error: "支付失败" };
    } finally {
      client.release();
    }
  },
  async cancelOrder(id) {
    await ready();
    const r = await pool().query("UPDATE orders SET status = '已取消' WHERE id = $1 AND status = '待支付' RETURNING id", [id]);
    return (r.rowCount ?? 0) > 0;
  },
  async refundOrder(id) {
    await ready();
    const r = await pool().query("UPDATE orders SET status = '已退款' WHERE id = $1 AND status = '已支付' RETURNING id", [id]);
    return (r.rowCount ?? 0) > 0;
  },
  async listEnrollments(userId) {
    await ready();
    const r = await pool().query(
      "SELECT e.*, c.title, c.date, c.duration, c.price FROM enrollments e LEFT JOIN courses c ON c.slug = e.course_slug WHERE e.user_id = $1 ORDER BY e.created_at DESC",
      [userId]
    );
    return r.rows as EnrollmentRow[];
  },

  async saveSmsCode({ phone, codeHash, expiresAt }) {
    await ready();
    await pool().query("INSERT INTO sms_codes (id, phone, code_hash, expires_at, used, attempts, created_at) VALUES ($1,$2,$3,$4,0,0,$5)",
      [randomUUID(), phone, codeHash, expiresAt, new Date().toISOString()]);
  },
  async latestSmsCode(phone) {
    await ready();
    const r = await pool().query("SELECT * FROM sms_codes WHERE phone = $1 ORDER BY created_at DESC LIMIT 1", [phone]);
    if (!r.rows[0]) return null;
    const row = r.rows[0];
    return { ...row, expires_at: Number(row.expires_at), used: Number(row.used), attempts: Number(row.attempts) } as SmsCodeRow;
  },
  async markSmsUsed(id) {
    await ready();
    await pool().query("UPDATE sms_codes SET used = 1 WHERE id = $1", [id]);
  },
  async bumpSmsAttempts(id) {
    await ready();
    const r = await pool().query("UPDATE sms_codes SET attempts = attempts + 1 WHERE id = $1 RETURNING attempts", [id]);
    return Number(r.rows[0]?.attempts ?? 0);
  },
  async countSmsSince(phone, sinceMs) {
    await ready();
    const r = await pool().query("SELECT created_at FROM sms_codes WHERE phone = $1", [phone]);
    return r.rows.filter((row) => new Date(row.created_at).getTime() >= sinceMs).length;
  },

  async listEvents() {
    await ready();
    const r = await pool().query("SELECT * FROM events ORDER BY date");
    return r.rows as EventRow[];
  },
  async createEvent(input) {
    await ready();
    const id = "E" + Date.now().toString(36);
    const r = await pool().query(
      "INSERT INTO events (id, title, type, date, location, capacity, enrolled, status, description, cover_url) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *",
      [id, String(input.title ?? "未命名活动"), String(input.type ?? "沙龙"), String(input.date ?? ""),
        String(input.location ?? ""), Number(input.capacity ?? 0), Number(input.enrolled ?? 0),
        String(input.status ?? "报名中"), String(input.description ?? ""), (input.cover_url as string) ?? null]
    );
    return r.rows[0] as EventRow;
  },
  async updateEvent(id, patch) {
    await ready();
    const q = buildUpdate("events", EVENT_FIELDS, patch, id);
    if (!q) return false;
    await pool().query(q.text, q.values);
    return true;
  },
  async deleteEvent(id) {
    await ready();
    await pool().query("DELETE FROM events WHERE id = $1", [id]);
  },

  async updateLead(id, patch) {
    await ready();
    const keys = Object.keys(patch).filter((k) => ["status", "note"].includes(k));
    if (keys.length === 0) return false;
    const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(", ");
    await pool().query(`UPDATE leads SET ${sets} WHERE id = $${keys.length + 1}`, [...keys.map((k) => patch[k]), id]);
    return true;
  },
  async getSettings() {
    await ready();
    const r = await pool().query("SELECT key, value FROM settings");
    return Object.fromEntries(r.rows.map((row) => [row.key, row.value]));
  },
  async saveSettings(patch) {
    await ready();
    for (const [k, v] of Object.entries(patch)) {
      await pool().query("INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [k, String(v)]);
    }
  },
  async updateUserPassword(id, passwordHash) {
    await ready();
    await pool().query("UPDATE users SET password = $1 WHERE id = $2", [passwordHash, id]);
  },
  async updateUserProfile(id, patch) {
    await ready();
    const keys = (Object.keys(patch) as ("name" | "company")[]).filter((k) => typeof patch[k] === "string");
    if (keys.length === 0) return;
    const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(", ");
    await pool().query(`UPDATE users SET ${sets} WHERE id = $${keys.length + 1}`, [...keys.map((k) => patch[k] as string), id]);
  },
};
