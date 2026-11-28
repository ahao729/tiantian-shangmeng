import { cookies } from "next/headers";
import { getSessionUser, type UserRow } from "./db";

export const SESSION_COOKIE = "tt_session";
export const SESSION_MAX_AGE = 7 * 24 * 3600;

export async function currentUser(): Promise<UserRow | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return getSessionUser(token);
}

export function isAdmin(user: UserRow | null): boolean {
  return !!user && user.role === "admin";
}

export function cookieOptions() {
  return { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: SESSION_MAX_AGE };
}
