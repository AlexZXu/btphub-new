"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BookingRow } from "@/lib/data";
import { formatDate, formatTime, weekdayShort } from "@/lib/format";
import { OpenIcon } from "@/components/icons";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";

const STATUS_LABEL: Record<BookingRow["status"], string> = {
  pending: "Pending",
  accepted: "Confirmed",
  denied: "Declined",
  expired: "No answer",
  cancelled: "Cancelled",
};

function StatusChip({ status }: { status: BookingRow["status"] }) {
  const cls =
    status === "accepted" ? "chip chip--confirmed" : status === "pending" ? "chip chip--pending" : "chip";
  return (
    <span className={cls} style={status !== "accepted" && status !== "pending" ? { background: "#e6e4e1", color: "#6b6b6b" } : undefined}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function kidsAndPets(b: BookingRow): string {
  const kids = b.kidsAges.length ? `Kids aged ${b.kidsAges.join(", ")}` : "";
  return [kids, b.pets].filter(Boolean).join(". ");
}

function BookingDetailsFields({ booking, who }: { booking: BookingRow; who: "customer" | "provider" }) {
  const rows: [label: string, value: string | undefined][] = [
    ["Date", `${weekdayShort(booking.date)} ${formatDate(booking.date)}`],
    ["Time", `${formatTime(booking.startTime)} to ${formatTime(booking.endTime)}`],
    who === "provider" ? ["Family", booking.customerName] : ["Babysitter", booking.providerName],
    ["Care for", booking.serviceCategory],
    ["Status", STATUS_LABEL[booking.status]],
    [
      "Estimated cost",
      booking.estimate === undefined ? undefined : `$${booking.estimate.toFixed(2)} at $${booking.rate} an hour`,
    ],
    ["Note from the family", booking.note],
    ["Kids and pets", who === "provider" ? kidsAndPets(booking) : undefined],
    ["Address", booking.visit?.address],
    ["House notes", booking.visit?.houseNotes],
    ["Review", booking.review ? `${booking.review.rating} of 5 stars. ${booking.review.text}` : undefined],
  ];
  return (
    <dl className="details">
      {rows.map(([label, value]) =>
        value ? (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

function ReviewForm({ booking, onDone }: { booking: BookingRow; onDone: () => void }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return setError("Please pick 1 to 5 stars.");
    setBusy(true);
    const res = await api("POST", "/api/reviews", { bookingId: booking.id, rating, text });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    onDone();
  }

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
      <fieldset className="stars">
        <legend className="form-label">How did it go?</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= rating ? "stars-on" : undefined}>
            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} />
            <span aria-hidden="true">★</span>
            <span className="sr-only">{n === 1 ? "1 star" : `${n} stars`}</span>
          </label>
        ))}
      </fieldset>
      <label className="form-label" htmlFor="review-text">
        Anything other families should know?
      </label>
      <textarea
        id="review-text"
        className="form-input"
        rows={4}
        maxLength={1000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {error ? <div className="form-error" role="alert">{error}</div> : null}
      <button className="btn-cta" disabled={busy}>
        Post Review
      </button>
    </form>
  );
}

/**
 * Booking table shared by every dashboard and bookings page.
 * `who` picks the counterpart column ("Customer" for sitters, "Babysitter"
 * for families). `actions` adds the buttons that fit the tab: accept or deny,
 * cancel, review a finished booking, or look for someone else.
 */
export default function BookingTable({
  rows,
  who,
  size = "normal",
  actions,
  showStatus = false,
}: {
  rows: BookingRow[];
  who: "customer" | "provider";
  size?: "small" | "normal";
  actions?: "answer" | "cancel" | "review" | "rebook";
  showStatus?: boolean;
}) {
  const router = useRouter();
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const counterLabel = who === "provider" ? "Customer" : "Babysitter";
  const cols = `0.8fr 1.2fr 1fr 1fr 1.7fr ${size === "small" ? "30px" : "40px"}${actions ? " 130px" : ""}`;
  const fontSize = size === "small" ? 14 : 15;

  function open(id: string) {
    setError("");
    setActingId(id);
  }

  function finish() {
    setActingId(null);
    router.refresh();
  }

  async function act(id: string, action: "accept" | "deny" | "cancel") {
    setBusy(true);
    setError("");
    const res = await api("PATCH", `/api/bookings/${id}`, { action });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    finish();
  }

  const details = rows.find((r) => r.id === detailsId);
  const acting = rows.find((r) => r.id === actingId);

  if (rows.length === 0) {
    return <div className="empty-state">No bookings here yet</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div className="thead" style={{ gridTemplateColumns: cols }}>
        <div>Day</div>
        <div>Date</div>
        <div>Start</div>
        <div>End</div>
        <div>{counterLabel}</div>
        <div />
        {actions ? <div /> : null}
      </div>
      <div className="table" style={{ fontSize }}>
        {rows.map((r) => (
          <div key={r.id} className="trow" style={{ gridTemplateColumns: cols }}>
            <div>{weekdayShort(r.date)}</div>
            <div>{formatDate(r.date)}</div>
            <div>{formatTime(r.startTime)}</div>
            <div>{formatTime(r.endTime)}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {who === "provider" ? r.customerName : r.providerName}
              {showStatus ? <StatusChip status={r.status} /> : null}
            </div>
            <button className="icon-btn" onClick={() => setDetailsId(r.id)} aria-label="Booking details">
              <OpenIcon size={size === "small" ? 15 : 19} />
            </button>
            {actions === "answer" ? (
              <button className="btn-action" onClick={() => open(r.id)}>
                Accept/Deny
              </button>
            ) : actions === "cancel" ? (
              <button className="btn-danger" style={{ padding: "3px 10px", fontSize: 13 }} onClick={() => open(r.id)}>
                Cancel
              </button>
            ) : actions === "review" && r.canReview ? (
              <button className="btn-action" onClick={() => open(r.id)}>
                Leave a review
              </button>
            ) : actions === "review" && r.review ? (
              <span aria-label={`You gave ${r.review.rating} of 5 stars`}>{"★".repeat(r.review.rating)}</span>
            ) : actions === "rebook" ? (
              <Link
                className="btn-action"
                style={{ textAlign: "center" }}
                href={`/home/customer/find?date=${r.date}&start=${r.startTime}&end=${r.endTime}`}
              >
                Other sitters
              </Link>
            ) : actions ? (
              <div />
            ) : null}
          </div>
        ))}
      </div>

      {details ? (
        <Modal title="Booking Details" onClose={() => setDetailsId(null)}>
          <BookingDetailsFields booking={details} who={who} />
        </Modal>
      ) : null}

      {acting && actions === "review" ? (
        <Modal title={`Review ${acting.providerName}`} onClose={() => setActingId(null)}>
          <ReviewForm booking={acting} onDone={finish} />
        </Modal>
      ) : null}

      {acting && (actions === "answer" || actions === "cancel") ? (
        <Modal
          title={actions === "answer" ? "Accept or decline?" : "Cancel this booking?"}
          onClose={() => setActingId(null)}
        >
          <BookingDetailsFields booking={acting} who={who} />
          {error ? <div className="form-error" role="alert">{error}</div> : null}
          <div style={{ display: "flex", width: "100%", gap: 10, marginTop: 8 }}>
            {actions === "answer" ? (
              <>
                <button className="btn-action" style={{ flex: 1, padding: "6px 14px" }} disabled={busy} onClick={() => act(acting.id, "accept")}>
                  Accept
                </button>
                <button className="btn-danger" style={{ flex: 1 }} disabled={busy} onClick={() => act(acting.id, "deny")}>
                  Decline
                </button>
              </>
            ) : (
              <>
                <button className="btn-danger" style={{ flex: 1 }} disabled={busy} onClick={() => act(acting.id, "cancel")}>
                  Yes, cancel it
                </button>
                <button className="btn-action" style={{ flex: 1, padding: "6px 14px" }} onClick={() => setActingId(null)}>
                  Keep it
                </button>
              </>
            )}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
