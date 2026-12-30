"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { BellIcon } from "@/components/icons";
import { api } from "@/lib/client-api";
import { timeAgo } from "@/lib/format";
import type { PortalStatus } from "@/lib/portal";

/** Opening the list marks everything read. New ones stay highlighted until it closes. */
export default function NotificationBell({
  notifications,
  onRead,
}: {
  notifications: PortalStatus["notifications"];
  onRead: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  function toggled(nowOpen: boolean) {
    setOpen(nowOpen);
    if (!unread) return;
    if (nowOpen) api("PATCH", "/api/notifications");
    else onRead();
  }

  return (
    <>
      <button
        className="bell"
        popoverTarget="notifications"
        aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
      >
        <BellIcon size={22} stroke="currentColor" aria-hidden="true" />
        {unread && !open ? <span className="bell-count">{unread}</span> : null}
      </button>
      <div
        id="notifications"
        popover="auto"
        className="popover popover--notices"
        ref={panel}
        // Not onToggle, which runs after the panel has already appeared empty.
        onBeforeToggle={(e) => toggled(e.newState === "open")}
      >
        <h2>Notifications</h2>
        {open && notifications.length === 0 ? (
          <p>Nothing yet. Booking requests, answers and messages will show up here.</p>
        ) : null}
        {open
          ? notifications.map((n) => (
              <Link
                key={n.id}
                href={n.href}
                className={"notice-row" + (n.read ? "" : " notice-row--new")}
                onClick={() => panel.current?.hidePopover()}
              >
                {n.text}
                <time dateTime={n.at}>{timeAgo(n.at)}</time>
              </Link>
            ))
          : null}
      </div>
    </>
  );
}
