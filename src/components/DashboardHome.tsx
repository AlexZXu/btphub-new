import dayjs from "dayjs";
import Link from "next/link";
import BookingTable from "@/components/BookingTable";
import CalendarMonth, { CalEvent } from "@/components/CalendarMonth";
import type { JoinRequest } from "@/lib/approvals";
import type { BookingRow } from "@/lib/data";
import { today } from "@/lib/time";

/** Shared customer/provider home dashboard (greeting, tables, mini calendar). */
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
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, height: "100%", minHeight: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16 }}>
        <h1 className="font-display" style={{ fontSize: 25, fontWeight: 600, color: "#1c1e1a" }}>
          Hi {firstName}, welcome to {neighborhoodName}
        </h1>
        <div style={{ fontSize: 14, fontWeight: 500, color: "#8a8a8a", whiteSpace: "nowrap" }}>
          {dayjs(today()).format("dddd, MMM. D, YYYY")}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.05fr 1fr", gap: 24, minHeight: 0, flexGrow: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, minWidth: 0 }}>
          <div className="dash-card">
            <div className="dash-card-title">Upcoming Bookings</div>
            <BookingTable rows={upcoming.slice(0, 4)} who={who} size="small" />
          </div>
          <div className="dash-card" style={{ flex: 1 }}>
            <div className="dash-card-title">Past Bookings</div>
            <BookingTable rows={past.slice(0, 4)} who={who} size="small" />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
          <div className="dash-card" style={{ padding: 5 }}>
            <CalendarMonth events={events} size="small" mode="static" />
          </div>
          <div className="dash-card" style={{ flex: 1 }}>
            <div className="dash-card-title">Awaiting Response</div>
            <div className="dash-card-sub">Bookings pending approval</div>
            <BookingTable rows={pending.slice(0, 3)} who={who} size="small" />
            {joinRequests ? (
              <>
                <div className="dash-card-sub">People asking to join</div>
                {joinRequests.length ? (
                  <Link className="link-green" href="/home/customer/neighbors">
                    {joinRequests.length === 1 ? `${joinRequests[0].name} is waiting` : `${joinRequests.length} people are waiting`} for an answer
                  </Link>
                ) : (
                  <div className="empty-state">Nobody is waiting</div>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
