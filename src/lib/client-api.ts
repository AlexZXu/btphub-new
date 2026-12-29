const OFFLINE = "We couldn't reach BTPHub. Check your connection and try again.";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

// Shared, so several requests that expire together only refresh once.
let refreshing: Promise<boolean> | null = null;
function refresh(): Promise<boolean> {
  refreshing ??= fetch("/api/auth/refresh", { method: "POST" })
    .then((res) => res.ok)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** Calls our API. Renews an expired session once, and always comes back with something to show. */
export async function api<T = Record<string, unknown>>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<ApiResult<T>> {
  const send = () =>
    fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  try {
    let res = await send();
    // A 401 from login means the wrong password, not an old session.
    if (res.status === 401 && path !== "/api/auth/login" && (await refresh())) res = await send();
    const data = await res.json().catch(() => null);
    if (res.ok) return { ok: true, data: data as T };
    return { ok: false, error: data?.error ?? "Something went wrong. Please try again." };
  } catch {
    return { ok: false, error: OFFLINE };
  }
}
