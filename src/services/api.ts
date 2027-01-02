// src/services/api.ts
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1';

export interface ServerFetchOptions extends RequestInit {
  tags?: string[];
  revalidate?: number | false;
  // page এর মূল data: server না পেলে throw — তখন আগের cache করা page থাকে বা error page দেখায়,
  // ফাঁকা page cache হয়ে যায় না
  required?: boolean;
}

const TIMEOUT_MS = 8_000;
// build এর সময় server বন্ধ থাকলে build আটকায় না — ফাঁকা page ৬০ সেকেন্ডে নিজে আবার তৈরি হয়
const isBuildPhase = () => process.env.NEXT_PHASE === "phase-production-build";
const RETRY_STATUS = new Set([500, 502, 503, 504]);

export async function serverFetch<T>(
  endpoint: string,
  options: ServerFetchOptions = {}
): Promise<T | null> {
  try {
    const { tags, revalidate, required, ...restOptions } = options;

    let fetchOptions: RequestInit;

    if (restOptions.cache === 'no-store') {
      // 'no-store' must never have next.revalidate or conflicting caching headers
      fetchOptions = {
        ...restOptions,
      };
    } else {
      const nextConfig: NextFetchRequestConfig = {
        ...(tags && tags.length > 0 ? { tags } : {}),
        revalidate: revalidate !== undefined ? revalidate : 60,
      };

      fetchOptions = {
        cache: 'force-cache',
        next: nextConfig,
        ...restOptions,
      };
    }

    // ধীর/বন্ধ server এ page অনন্তকাল আটকে না থাকে: ৮ সেকেন্ড, net সমস্যা বা 5xx হলে আর একবার
    let res: Response | null = null;
    let lastError: unknown = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        res = await fetch(`${BASE_URL}${endpoint}`, { ...fetchOptions, signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (!RETRY_STATUS.has(res.status)) break;
      } catch (error) {
        res = null;
        lastError = error;
      }
    }

    if (!res || RETRY_STATUS.has(res.status)) {
      const reason = res ? `status ${res.status}` : String(lastError);
      if (required && !isBuildPhase()) throw new Error(`Server unavailable (${endpoint}): ${reason}`);
      console.error(`Server Fetch Error (${endpoint}): ${reason}`);
      return null;
    }
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    if (options.required && !isBuildPhase()) throw error;
    console.error(`Server Fetch Error (${endpoint}):`, error);
    return null;
  }
}