import { sqliteRepo } from "./adapters/sqlite";
import { databaseUrl } from "./db-url";
import { pgRepo } from "./adapters/pg";

export * from "./adapters/types";

/**
 * 数据层入口：
 * - 配置了 DATABASE_URL → 使用 Postgres
 * - 否则 → 使用本地 SQLite（web/data/app.db），零配置即可运行
 */
const repo = databaseUrl() ? pgRepo : sqliteRepo;

export const mode = databaseUrl() ? "postgres" : "sqlite";

export const findUserByPhone = repo.findUserByPhone.bind(repo);
export const createUser = repo.createUser.bind(repo);
export const getUserById = repo.getUserById.bind(repo);
export const createSession = repo.createSession.bind(repo);
export const getSessionUser = repo.getSessionUser.bind(repo);
export const deleteSession = repo.deleteSession.bind(repo);

export const listMembers = repo.listMembers.bind(repo);
export const createMember = repo.createMember.bind(repo);
export const updateMember = repo.updateMember.bind(repo);
export const deleteMember = repo.deleteMember.bind(repo);

export const listApplications = repo.listApplications.bind(repo);
export const updateApplication = repo.updateApplication.bind(repo);

export const listCourses = repo.listCourses.bind(repo);
export const updateCourse = repo.updateCourse.bind(repo);

export const listArticles = repo.listArticles.bind(repo);
export const updateArticle = repo.updateArticle.bind(repo);
export const getArticleBySlug = repo.getArticleBySlug.bind(repo);

export const createLead = repo.createLead.bind(repo);
export const listLeads = repo.listLeads.bind(repo);

export const createOrder = repo.createOrder.bind(repo);
export const getOrder = repo.getOrder.bind(repo);
export const listOrders = repo.listOrders.bind(repo);
export const payOrder = repo.payOrder.bind(repo);
export const cancelOrder = repo.cancelOrder.bind(repo);
export const refundOrder = repo.refundOrder.bind(repo);
export const listEnrollments = repo.listEnrollments.bind(repo);

export const saveSmsCode = repo.saveSmsCode.bind(repo);
export const latestSmsCode = repo.latestSmsCode.bind(repo);
export const markSmsUsed = repo.markSmsUsed.bind(repo);
export const bumpSmsAttempts = repo.bumpSmsAttempts.bind(repo);
export const countSmsSince = repo.countSmsSince.bind(repo);

export const listEvents = repo.listEvents.bind(repo);
export const createEvent = repo.createEvent.bind(repo);
export const updateEvent = repo.updateEvent.bind(repo);
export const deleteEvent = repo.deleteEvent.bind(repo);

export const updateLead = repo.updateLead.bind(repo);
export const getSettings = repo.getSettings.bind(repo);
export const saveSettings = repo.saveSettings.bind(repo);
export const updateUserPassword = repo.updateUserPassword.bind(repo);
export const updateUserProfile = repo.updateUserProfile.bind(repo);
