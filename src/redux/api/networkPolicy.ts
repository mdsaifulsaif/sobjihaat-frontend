import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import toast from "react-hot-toast";

// ✅ সব API request এর একই নিয়ম:
//  - timeout: data আনা (GET) ২০ সেকেন্ড, পাঠানো/upload ৯০ সেকেন্ড
//  - retry: শুধু GET, net সমস্যা/timeout/5xx এ ২ বার (0.6s, 1.5s পর)। order/payment এর মতো
//    POST/PATCH কখনো আপনা থেকে আবার যায় না (দুবার হয়ে যেতে পারে)
//  - 429 (অনেক বেশি request) আর data আনতে না পারলে একটাই বার্তা দেখানো (বারবার না)

const GET_TIMEOUT = 20_000;
const SEND_TIMEOUT = 90_000;
const RETRY_DELAYS = [600, 1500];
const RETRYABLE_STATUS = new Set([500, 502, 503, 504]);

type Query = BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>;

const isOffline = () => typeof navigator !== "undefined" && navigator.onLine === false;

export const isTransientError = (error?: FetchBaseQueryError) => {
  if (!error) return false;
  if (error.status === "FETCH_ERROR" || error.status === "TIMEOUT_ERROR") return true;
  return typeof error.status === "number" && RETRYABLE_STATUS.has(error.status);
};

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      resolve();
    }, { once: true });
  });

const messageOf = (error: FetchBaseQueryError) =>
  (error as { data?: { message?: string } }).data?.message;

export const withNetworkPolicy = (base: Query): Query => async (args, api, extraOptions) => {
  const req: FetchArgs = typeof args === "string" ? { url: args } : args;
  const method = (req.method || "GET").toUpperCase();
  const isGet = method === "GET";
  const call = () => base({ timeout: isGet ? GET_TIMEOUT : SEND_TIMEOUT, ...req }, api, extraOptions);

  let result = await call();
  if (isGet) {
    for (const delay of RETRY_DELAYS) {
      if (!isTransientError(result.error) || api.signal.aborted || isOffline()) break;
      await wait(delay, api.signal);
      if (api.signal.aborted) break;
      result = await call();
    }
  }

  const error = result.error;
  if (error && typeof window !== "undefined" && !api.signal.aborted) {
    if (error.status === 429) {
      toast.error(messageOf(error) || "Too many requests. Please wait a moment and try again.", { id: "rate-limit" });
    } else if (api.type === "query" && isTransientError(error) && !isOffline()) {
      // offline হলে নিচের "No internet" bar ই যথেষ্ট
      toast.error(
        error.status === "TIMEOUT_ERROR"
          ? "The server is taking too long. Please try again."
          : "Couldn't load some data. Please check your connection and try again.",
        { id: "load-failed" },
      );
    }
  }
  return result;
};

// ✅ page বদলালে আগের page এর যে request আর কেউ চাইছে না, সেগুলো বাতিল।
// RTK Query subscription হিসাব store এ একটু দেরিতে (≈0.5s) লেখে, তাই ১ সেকেন্ড পরে দেখা হয় —
// নতুন page একই data চাইলে সেটা subscribe হয়ে যায় আর বাতিল হয় না।
type ApiLike = {
  reducerPath: string;
  util: { getRunningQueryThunk: (endpointName: never, args: never) => unknown };
};
type StoreLike = { getState: () => unknown; dispatch: (action: never) => unknown };

export const cancelUnusedQueries = (store: StoreLike, api: ApiLike) => {
  const state = (store.getState() as Record<string, unknown>)[api.reducerPath] as
    | {
        queries: Record<string, { status?: string; endpointName?: string; originalArgs?: unknown } | undefined>;
        subscriptions: Record<string, Record<string, unknown> | undefined>;
      }
    | undefined;
  if (!state) return;
  for (const [key, q] of Object.entries(state.queries)) {
    if (q?.status !== "pending" || !q.endpointName) continue;
    const subs = state.subscriptions[key];
    if (subs && Object.keys(subs).length > 0) continue;
    const running = store.dispatch(
      api.util.getRunningQueryThunk(q.endpointName as never, q.originalArgs as never) as never,
    ) as { abort?: () => void } | undefined;
    running?.abort?.();
  }
};
