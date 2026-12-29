import { NextRequest, NextResponse } from "next/server";
import type { z } from "zod";
import { ApiError } from "@/lib/api-error";
import { getSession, type Role, type SessionUser } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { clientIp, limitAttempts } from "@/lib/rate-limit";

export { ApiError };

interface Options<S extends z.ZodType> {
  body?: S;
  /** Attempts allowed per visitor. */
  limit?: { name: string; max: number; minutes: number };
}

interface Context<B> {
  req: NextRequest;
  body: B;
  params: Record<string, string>;
}

type Result = Response | Record<string, unknown>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Segment = { params: Promise<any> };

async function run<S extends z.ZodType>(
  req: NextRequest,
  segment: Segment,
  opts: Options<S>,
  handler: (ctx: Context<z.output<S>>) => Promise<Result>,
): Promise<Response> {
  try {
    const params = (await segment?.params) ?? {};
    // An id that can't exist gets the same answer as one that doesn't.
    if (params.id !== undefined && !/^[a-f\d]{24}$/i.test(params.id)) throw new ApiError(404, "Not found.");

    let body = undefined as z.output<S>;
    if (opts.body) {
      const parsed = opts.body.safeParse(await req.json().catch(() => null));
      if (!parsed.success) throw new ApiError(400, parsed.error.issues[0].message);
      body = parsed.data;
    }
    await dbConnect();
    if (opts.limit) {
      await limitAttempts(`${opts.limit.name}:${clientIp(req)}`, opts.limit.max, opts.limit.minutes);
    }
    const result = await handler({ req, body, params });
    return result instanceof Response ? result : NextResponse.json(result);
  } catch (err) {
    if (err instanceof ApiError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error(`[api] ${req.method} ${req.nextUrl.pathname}`, err);
    return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
  }
}

/** A route anyone can call. */
export function route<S extends z.ZodType>(
  opts: Options<S>,
  handler: (ctx: Context<z.output<S>>) => Promise<Result>,
) {
  return (req: NextRequest, segment: Segment) => run(req, segment, opts, handler);
}

/** A route for logged-in members with one of `roles`. */
export function memberRoute<S extends z.ZodType>(
  roles: Role[],
  opts: Options<S>,
  handler: (ctx: Context<z.output<S>> & { session: SessionUser }) => Promise<Result>,
) {
  return async (req: NextRequest, segment: Segment) => {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
    if (!roles.includes(session.role)) {
      return NextResponse.json({ error: "Your account can't do that." }, { status: 403 });
    }
    return run(req, segment, opts, (ctx) => handler({ ...ctx, session }));
  };
}

export const created = (id: unknown) => NextResponse.json({ id: String(id) }, { status: 201 });
