"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import type { JoinRequest } from "@/lib/approvals";
import { api } from "@/lib/client-api";

/** People waiting to join, with approve and decline. Used by families and admins. */
export default function JoinRequests({
  requests,
  showNeighborhood = false,
}: {
  requests: JoinRequest[];
  showNeighborhood?: boolean;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function decide(r: JoinRequest, action: "approve" | "decline") {
    if (action === "decline" && !confirm(`Decline ${r.name}? They won't be able to join.`)) return;
    setBusyId(r.userId);
    setError("");
    const res = await api("PATCH", `/api/members/${r.userId}`, { action });
    setBusyId(null);
    if (!res.ok) setError(res.error);
    router.refresh();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {error ? <div className="form-error" role="alert">{error}</div> : null}
      {requests.length === 0 ? <div className="empty-state">Nobody is waiting to join</div> : null}
      {requests.map((r) => (
        <div key={r.userId} className="join-row">
          <div>
            <strong>{r.name}</strong>{" "}
            <span className="chip chip--confirmed">{r.role === "provider" ? `Sitter, ${r.age}` : "Family"}</span>{" "}
            {r.emailConfirmed ? null : <span className="chip chip--pending">Email not confirmed</span>}
            <div>{r.address}</div>
            <div className="join-meta">
              {showNeighborhood ? `${r.neighborhood}. ` : ""}Asked {dayjs(r.askedAt).format("MMM D")}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-action" disabled={busyId !== null} onClick={() => decide(r, "approve")}>
              Approve
            </button>
            <button className="btn-danger" disabled={busyId !== null} onClick={() => decide(r, "decline")}>
              Decline
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
