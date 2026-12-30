import dayjs from "dayjs";
import Link from "next/link";
import BookingTable from "@/components/BookingTable";
import CalendarMonth, { CalEvent } from "@/components/CalendarMonth";
import PortalPage from "@/components/PortalPage";
import type { JoinRequest } from "@/lib/approvals";
import type { BookingRow } from "@/lib/data";
import { today } from "@/lib/time";

/** Shared customer/provider home dashboard (greeting, bookings, and a rail with the calendar and what's waiting). */
export default function DashboardHome({
  firstName,
  neighborhoodName,
  who,
  upcoming,
  past,
  pending,
  events,
  joinRequests,
}: {
  firstName: string;
  neighborhoodName: string;
  who: "customer" | "provider";
  upcoming: BookingRow[];
  past: BookingRow[];
  pending: BookingRow[];
  events: CalEvent[];
  /** Families only. Sitters don't decide who joins. */
  joinRequests?: JoinRequest[];
}) {
  const rail = (
    <>
      <section className="dash-card">
        <h2 className="dash-card-title">{who === "provider" ? "Requests to answer" : "Waiting on a sitter"}</h2>
        <BookingTable rows={pending.slice(0, 3)} who={who} size="small" empty="No open requests" />
        {who === "provider" && pending.length > 0 ? (
          <Link className="link-green" href="/home/provider/bookings?tab=requests">
            {pending.length === 1 ? "Answer this request" : `Answer all ${pending.length} requests`}
          </Link>
        ) : null}
      </section>
      {joinRequests?.length ? (
        <section className="dash-card">
          <h2 className="dash-card-title">People asking to join</h2>
          <Link className="link-green" href="/home/customer/neighbors">
            {joinRequests.length === 1 ? `${joinRequests[0].name} is waiting` : `${joinRequests.length} people are waiting`} for an answer
          </Link>
        </section>
      ) : null}
      <section className="dash-card">
        <CalendarMonth events={events} size="small" mode="static" />
      </section>
    </>
  );

  return (
    <PortalPage
      title={`Hi ${firstName}, welcome to ${neighborhoodName}`}
      aside={dayjs(today()).format("dddd, MMM. D, YYYY")}
      rail={rail}
    >
      <section className="dash-card">
        <h2 className="dash-card-title">Upcoming bookings</h2>
        <BookingTable rows={upcoming.slice(0, 4)} who={who} size="small" />
      </section>
      <section className="dash-card page-last">
        <h2 className="dash-card-title">Past bookings</h2>
        <BookingTable rows={past.slice(0, 4)} who={who} size="small" />
      </section>
    </PortalPage>
  );
}
