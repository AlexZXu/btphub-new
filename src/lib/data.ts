import { cache } from "react";
import dayjs from "dayjs";
import { dbConnect } from "@/lib/db";
import { getSession } from "@/lib/auth";
import {
  Booking,
  Customer,
  IBooking,
  ICustomer,
  INeighborhood,
  IProvider,
  IState,
  IUser,
  Neighborhood,
  Provider,
  State,
  Availability,
  IAvailability,
  InfoRequest,
  IInfoRequest,
} from "@/models";
import { shortenName } from "@/lib/format";
import { expandProviderSchedule, expandRules, type ScheduleSlot } from "@/lib/schedule";
import { CARE_NEEDS, type CareNeed } from "@/lib/constants";
import type { CalEvent } from "@/components/CalendarMonth";

export type BookingScope = "upcoming" | "past" | "pending" | "cancelled";

export interface BookingRow {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: IBooking["status"];
  serviceCategory: string;
  customerName: string;
  providerName: string;
  providerId: string;
}

export interface NeighborhoodRow {
  id: string;
  name: string;
  city: string;
  stateCode: string;
  zip: string;
  fee: number;
  memberCount: number;
  providerCount: number;
}

export interface ProviderCard {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  bio: string;
  startDate: string;
  rates: { serviceType: string; rate: number }[];
  askRate: number;
}

/** Session plus the caller's customer/provider documents, deduped per request. */
export const getViewer = cache(async () => {
  // Read cookies first: it opts the route into dynamic rendering before any
  // database work happens (which would fail during `next build`).
  const session = await getSession();
  if (!session) return null;
  await dbConnect();
  const [customer, provider] = await Promise.all([
    session.role === "customer"
      ? Customer.findOne({ user: session.userId }).populate<{ neighborhood: INeighborhood }>("neighborhood").lean()
      : null,
    session.role === "provider"
      ? Provider.findOne({ user: session.userId }).populate<{ neighborhood: INeighborhood }>("neighborhood").lean()
      : null,
  ]);
  return { session, customer, provider };
});

function scopeFilter(scope: BookingScope): Record<string, unknown> {
  const today = dayjs().format("YYYY-MM-DD");
  switch (scope) {
    case "upcoming":
      return { status: "accepted", date: { $gte: today } };
    case "past":
      return { status: "accepted", date: { $lt: today } };
    case "pending":
      return { status: "pending" };
    case "cancelled":
      return { status: "cancelled" };
  }
}

type PopulatedBooking = Omit<IBooking, "customer" | "provider"> & {
  customer: ICustomer & { user: IUser };
  provider: IProvider & { user: IUser };
};

function toRow(b: PopulatedBooking): BookingRow {
  return {
    id: String(b._id),
    date: b.date,
    startTime: b.startTime,
    endTime: b.endTime,
    status: b.status,
    serviceCategory: b.serviceCategory,
    customerName: shortenName(b.customer.user.firstName, b.customer.user.lastName),
    providerName: shortenName(b.provider.user.firstName, b.provider.user.lastName),
    providerId: String(b.provider._id),
  };
}

async function queryBookings(filter: Record<string, unknown>): Promise<BookingRow[]> {
  await dbConnect();
  const rows = (await Booking.find(filter)
    .sort({ date: 1, startTime: 1 })
    .populate({ path: "customer", populate: { path: "user" } })
    .populate({ path: "provider", populate: { path: "user" } })
    .lean()) as unknown as PopulatedBooking[];
  return rows.map(toRow);
}

export async function getCustomerBookings(customerId: string, scope: BookingScope) {
  return queryBookings({ customer: customerId, ...scopeFilter(scope) });
}

export async function getProviderBookings(providerId: string, scope: BookingScope) {
  return queryBookings({ provider: providerId, ...scopeFilter(scope) });
}

export const listNeighborhoods = cache(async (): Promise<NeighborhoodRow[]> => {
  await dbConnect();
  const [nbhs, customerCounts, providerCounts] = await Promise.all([
    Neighborhood.find().sort({ name: 1 }).lean<INeighborhood[]>(),
    Customer.aggregate<{ _id: unknown; n: number }>([{ $group: { _id: "$neighborhood", n: { $sum: 1 } } }]),
    Provider.aggregate<{ _id: unknown; n: number }>([{ $group: { _id: "$neighborhood", n: { $sum: 1 } } }]),
  ]);
  const cc = new Map(customerCounts.map((c) => [String(c._id), c.n]));
  const pc = new Map(providerCounts.map((c) => [String(c._id), c.n]));
  return nbhs.map((n) => ({
    id: String(n._id),
    name: n.name,
    city: n.city,
    stateCode: n.stateCode,
    zip: n.zip,
    fee: n.fee,
    memberCount: (cc.get(String(n._id)) ?? 0) + (pc.get(String(n._id)) ?? 0),
    providerCount: pc.get(String(n._id)) ?? 0,
  }));
});

export interface NeighborhoodSummary {
  id: string;
  name: string;
  city: string;
  stateCode: string;
  zip: string;
  county?: string;
  totalHomes?: number;
  sitterCount: number;
  familyCount: number;
  /** Hourly range for one kid across the neighborhood's sitters. */
  rateMin: number | null;
  rateMax: number | null;
  /** The next 7 days, and whether any sitter still has hours free. */
  week: { date: string; open: boolean }[];
  /** How many sitters fit each kind of care over the next two weeks. */
  needs: Record<CareNeed, number>;
}

function slotFitsNeed(need: CareNeed, slot: ScheduleSlot): boolean {
  const weekday = dayjs(slot.date).day();
  switch (need) {
    case "after-school":
      return weekday >= 1 && weekday <= 5 && slot.startTime < "17:00" && slot.endTime > "15:30";
    case "date-night":
      return (weekday === 5 || weekday === 6) && slot.endTime >= "21:00";
    case "weekends":
      return weekday === 0 || weekday === 6;
    default:
      return true;
  }
}

/**
 * Neighborhood totals for the public pages. Sitters are teenagers, so nothing
 * here may identify one: no names, photos, ages or individual schedules.
 */
export const getNeighborhoodSummaries = cache(async (): Promise<NeighborhoodSummary[]> => {
  await dbConnect();
  const from = dayjs().format("YYYY-MM-DD");
  const to = dayjs().add(13, "day").format("YYYY-MM-DD");
  const now = dayjs().format("HH:mm");
  const next7 = Array.from({ length: 7 }, (_, i) => dayjs().add(i, "day").format("YYYY-MM-DD"));

  const [nbhs, providers, families, bookings] = await Promise.all([
    Neighborhood.find().sort({ name: 1 }).lean<INeighborhood[]>(),
    Provider.find({ status: "active" }).select("neighborhood rates").lean<IProvider[]>(),
    Customer.aggregate<{ _id: unknown; n: number }>([
      { $match: { status: "active" } },
      { $group: { _id: "$neighborhood", n: { $sum: 1 } } },
    ]),
    Booking.find({ status: { $in: ["pending", "accepted"] }, date: { $gte: from, $lte: to } })
      .select("provider date startTime endTime")
      .lean<IBooking[]>(),
  ]);
  const rules = await Availability.find({ provider: { $in: providers.map((p) => p._id) } }).lean<IAvailability[]>();
  const familyCounts = new Map(families.map((f) => [String(f._id), f.n]));

  const sitters = providers.map((p) => {
    const id = String(p._id);
    const booked = bookings.filter((b) => String(b.provider) === id);
    const open = expandRules(rules.filter((r) => String(r.provider) === id), from, to).filter(
      (s) =>
        !(s.date === from && s.endTime <= now) &&
        !booked.some((b) => b.date === s.date && b.startTime < s.endTime && b.endTime > s.startTime),
    );
    const rateFor = (type: string) => p.rates?.find((r) => r.serviceType === type)?.rate;
    const sitsKids = rateFor("1 Kid") !== undefined || rateFor("2 Kids") !== undefined;
    const sitsPets = rateFor("1 Pet") !== undefined || rateFor("2 Pets") !== undefined;
    return {
      neighborhood: String(p.neighborhood),
      kidRate: rateFor("1 Kid"),
      openDates: new Set(open.map((s) => s.date)),
      fits: (need: CareNeed) =>
        need === "babysitting" ? sitsKids : need === "pets" ? sitsPets : sitsKids && open.some((s) => slotFitsNeed(need, s)),
    };
  });

  return nbhs.map((n) => {
    const local = sitters.filter((s) => s.neighborhood === String(n._id));
    // With a single sitter, a rate or an open day would describe that one person.
    const shareable = local.length > 1 ? local : [];
    const rates = shareable.flatMap((s) => s.kidRate ?? []);
    return {
      id: String(n._id),
      name: n.name,
      city: n.city,
      stateCode: n.stateCode,
      zip: n.zip,
      county: n.county,
      totalHomes: n.totalHomes,
      sitterCount: local.length,
      familyCount: familyCounts.get(String(n._id)) ?? 0,
      rateMin: rates.length ? Math.min(...rates) : null,
      rateMax: rates.length ? Math.max(...rates) : null,
      week: next7.map((date) => ({ date, open: shareable.some((s) => s.openDates.has(date)) })),
      needs: Object.fromEntries(
        CARE_NEEDS.map(({ key }) => [key, local.filter((s) => s.fits(key)).length]),
      ) as Record<CareNeed, number>,
    };
  });
});

/** Site-wide totals for the homepage, counted from the database. */
export const getPublicStats = cache(async () => {
  const summaries = await getNeighborhoodSummaries();
  const sits = await Booking.countDocuments({ status: "accepted", date: { $lt: dayjs().format("YYYY-MM-DD") } });
  const staffed = summaries.filter((n) => n.sitterCount > 0);
  const rates = staffed.flatMap((n) => [n.rateMin ?? [], n.rateMax ?? []].flat());
  return {
    neighborhoods: staffed.length,
    sitters: staffed.reduce((sum, n) => sum + n.sitterCount, 0),
    sits,
    rateMin: rates.length ? Math.min(...rates) : null,
    rateMax: rates.length ? Math.max(...rates) : null,
  };
});

export const listStates = cache(async (): Promise<IState[]> => {
  await dbConnect();
  return State.find().sort({ code: 1 }).lean<IState[]>();
});

/** Active sitters in a neighborhood, for the find-a-babysitter roster. */
export async function getProviderRoster(neighborhoodId: string): Promise<ProviderCard[]> {
  await dbConnect();
  const rows = (await Provider.find({ neighborhood: neighborhoodId, status: "active" })
    .populate("user")
    .lean()) as unknown as (IProvider & { user: IUser })[];
  return rows
    .map((p) => ({
      id: String(p._id),
      firstName: p.user.firstName,
      lastName: p.user.lastName,
      age: dayjs().diff(p.birthday, "year"),
      bio: p.bio,
      startDate: p.startDate,
      rates: (p.rates ?? []).map((r) => ({ serviceType: r.serviceType, rate: r.rate })),
      askRate: p.rates?.find((r) => r.serviceType === "1 Kid")?.rate ?? p.rates?.[0]?.rate ?? 0,
    }))
    .sort((a, b) => a.firstName.localeCompare(b.firstName));
}

export interface AvailabilityRow {
  id: string;
  kind: IAvailability["kind"];
  weekday?: number;
  repeats?: string;
  startDate?: string;
  endDate?: string;
  date?: string;
  startTime: string;
  endTime: string;
}

export async function getAvailabilityRules(providerId: string): Promise<AvailabilityRow[]> {
  await dbConnect();
  const rules = await Availability.find({ provider: providerId }).lean<IAvailability[]>();
  return rules.map((r) => ({
    id: String(r._id),
    kind: r.kind,
    weekday: r.weekday,
    repeats: r.repeats,
    startDate: r.startDate,
    endDate: r.endDate,
    date: r.date,
    startTime: r.startTime,
    endTime: r.endTime,
  }));
}

export interface AdminProviderRow {
  id: string;
  name: string;
  email: string;
  streetAddress: string;
  neighborhoodName: string;
  neighborhoodZip: string;
  neighborhoodState: string;
  status: string;
}

export async function listProvidersAdmin(): Promise<AdminProviderRow[]> {
  await dbConnect();
  const rows = (await Provider.find()
    .populate("user")
    .populate("neighborhood")
    .lean()) as unknown as (IProvider & { user: IUser; neighborhood: INeighborhood })[];
  return rows.map((p) => ({
    id: String(p._id),
    name: `${p.user.firstName} ${p.user.lastName}`,
    email: p.user.email,
    streetAddress: p.streetAddress,
    neighborhoodName: p.neighborhood?.name ?? "—",
    neighborhoodZip: p.neighborhood?.zip ?? "",
    neighborhoodState: p.neighborhood?.stateCode ?? "",
    status: p.status,
  }));
}

/**
 * Calendar events for a dashboard/schedule view, covering a wide month range
 * so client-side month navigation needs no refetch. Providers see their
 * availabilities (green) plus confirmed bookings (pink); customers see their
 * confirmed bookings.
 */
export async function getCalendarEvents(
  viewer: "customer" | "provider",
  id: string,
): Promise<CalEvent[]> {
  await dbConnect();
  const from = dayjs().subtract(3, "month").startOf("month").format("YYYY-MM-DD");
  const to = dayjs().add(4, "month").endOf("month").format("YYYY-MM-DD");
  const events: CalEvent[] = [];

  const bookings = await queryBookings({
    [viewer]: id,
    status: "accepted",
    date: { $gte: from, $lte: to },
  });
  for (const b of bookings) {
    events.push({
      id: `b-${b.id}`,
      date: b.date,
      startTime: b.startTime,
      endTime: b.endTime,
      type: "booking",
      label: viewer === "provider" ? b.customerName : b.providerName,
    });
  }

  if (viewer === "provider") {
    const slots = await expandProviderSchedule(id, from, to);
    for (const s of slots) {
      events.push({
        id: `a-${s.availabilityId}-${s.date}`,
        date: s.date,
        startTime: s.startTime,
        endTime: s.endTime,
        type: "availability",
        kind: s.kind,
        ruleId: s.availabilityId,
      });
    }
  }
  return events;
}

export async function listInfoRequests(status?: "pending" | "processed"): Promise<
  (Omit<IInfoRequest, "_id"> & { id: string })[]
> {
  await dbConnect();
  const rows = await InfoRequest.find(status ? { status } : {})
    .sort({ createdAt: -1 })
    .lean<IInfoRequest[]>();
  return rows.map((r) => ({ ...r, id: String(r._id) }));
}
