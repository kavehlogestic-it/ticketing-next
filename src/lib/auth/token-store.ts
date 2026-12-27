import "server-only";

import { cookies } from "next/headers";

/** The backend's SignalR hub reads the same cookie name (Program.cs). */
const ACCESS_TOKEN_COOKIE = "__access_token";
/** Written by earlier versions; removed at login and logout. */
const LEGACY_COOKIES = ["__refresh_token", "__user_session"];

/**
 * Determine if cookies should have the Secure flag.
 * For local network / offline intranet deployments running over plain HTTP (e.g. http://192.168.x.x:3000),
 * setting `secure: true` causes modern browsers to drop or refuse sending cookies on subsequent HTTP requests.
 * Therefore, we only set `secure: true` if COOKIE_SECURE is explicitly "true" or NEXT_PUBLIC_APP_URL starts with https://.
 */
const isSecure =
  process.env.COOKIE_SECURE === "true" ||
  (process.env.COOKIE_SECURE !== "false" &&
    Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://")));

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}

/** Stores the token for exactly as long as the backend accepts it. */
export async function setTokens({
  accessToken,
  expiresAt,
}: {
  accessToken: string;
  expiresAt: string;
}) {
  const store = await cookies();
  store.set(ACCESS_TOKEN_COOKIE, accessToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
  for (const name of LEGACY_COOKIES) store.delete(name);
}

export async function clearTokens() {
  const store = await cookies();
  for (const name of [ACCESS_TOKEN_COOKIE, ...LEGACY_COOKIES]) store.delete(name);
}
