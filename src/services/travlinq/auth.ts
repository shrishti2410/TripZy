const AUTH_BASE_URL = "https://api.travlinq.provesio.com/api/v1/auth";
const API_KEY = process.env.TRAVLINQ_API_KEY ?? "";
const USERNAME = process.env.TRAVLINQ_USERNAME ?? "";
const PASSWORD = process.env.TRAVLINQ_PASSWORD ?? "";
const COMPANY_CODE = process.env.TRAVLINQ_COMPANY_CODE ?? "";

const SESSION_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

interface Session {
  token: string;
  expiresAt: number;
}

let session: Session | null = null;
let loginPromise: Promise<string> | null = null;

async function login(): Promise<string> {
  const url = `${AUTH_BASE_URL}/login`;
  const requestHeaders = {
    "Content-Type": "application/json",
    "X-API-KEY": API_KEY,
  };
  const requestBody = {
    userName: USERNAME,
    password: PASSWORD,
    companyCode: COMPANY_CODE,
  };

  console.log("[Travlinq Auth] LOGIN REQUEST ─────────────────────────");
  console.log("[Travlinq Auth] URL:    ", url);
  console.log("[Travlinq Auth] Headers:", JSON.stringify(requestHeaders, null, 2));
  console.log("[Travlinq Auth] Body:   ", JSON.stringify(requestBody, null, 2));

  const res = await fetch(url, {
    method: "POST",
    headers: requestHeaders,
    body: JSON.stringify(requestBody),
    cache: "no-store",
  });

  const rawText = await res.text();

  console.log("[Travlinq Auth] LOGIN RESPONSE ────────────────────────");
  console.log("[Travlinq Auth] Status: ", res.status, res.statusText);
  console.log("[Travlinq Auth] Headers:", JSON.stringify(Object.fromEntries(res.headers.entries()), null, 2));
  console.log("[Travlinq Auth] Body:   ", rawText);

  if (!res.ok) {
    throw new Error(`Travlinq auth failed (${res.status}): ${rawText}`);
  }

  let data: { data?: Array<{ sessionId?: string }> };
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(`Travlinq auth response is not JSON: ${rawText}`);
  }

  const token = data.data?.[0]?.sessionId;
  if (!token) {
    throw new Error(`Travlinq auth response missing token: ${JSON.stringify(data)}`);
  }

  console.log("[Travlinq Auth] Token obtained successfully (first 20 chars):", token.slice(0, 20) + "…");

  session = { token, expiresAt: Date.now() + SESSION_TTL_MS };
  return token;
}

/**
 * Returns a valid session token, re-logging in if the session is missing or
 * within 5 minutes of expiry. Concurrent callers share a single in-flight
 * login request to avoid hammering the auth endpoint.
 */
export async function getSessionToken(): Promise<string> {
  const REFRESH_BUFFER_MS = 5 * 60 * 1000; // refresh 5 min before expiry

  if (session && Date.now() < session.expiresAt - REFRESH_BUFFER_MS) {
    return session.token;
  }

  // De-duplicate concurrent login requests
  if (!loginPromise) {
    loginPromise = login().finally(() => {
      loginPromise = null;
    });
  }

  return loginPromise;
}

/** Returns headers required for all authenticated Travlinq API calls. */
export function authHeaders(): Record<string, string> {
  if (!session) {
    throw new Error("No active Travlinq session — call getSessionToken() first");
  }
  return {
    "Content-Type": "application/json",
    "X-API-KEY": API_KEY,
    sessionId: session.token,
  };
}

/**
 * Convenience wrapper: ensure a valid session then return auth headers.
 * Use this before every API call.
 */
export async function getAuthHeaders(): Promise<Record<string, string>> {
  await getSessionToken();
  return authHeaders();
}
