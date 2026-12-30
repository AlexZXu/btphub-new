"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import logo from "../../public/logo.png";
import LogoutLink from "@/components/LogoutLink";
import NotificationBell from "@/components/NotificationBell";
import {
  BookmarkIcon,
  CalendarIcon,
  ClockIcon,
  HomeIcon,
  LogoutIcon,
  PeopleIcon,
  PersonIcon,
  SearchIcon,
} from "@/components/icons";
import { api } from "@/lib/client-api";
import type { PortalStatus } from "@/lib/portal";

const ICON = { size: 21, stroke: "currentColor", "aria-hidden": true } as const;

// Five at most, so they fit across the bottom of a phone.
const LINKS = {
  customer: [
    { path: "", label: "Home", icon: <HomeIcon {...ICON} /> },
    { path: "/find", label: "Find a sitter", icon: <SearchIcon {...ICON} /> },
    { path: "/bookings", label: "Bookings", icon: <BookmarkIcon {...ICON} /> },
    { path: "/schedule", label: "Calendar", icon: <CalendarIcon {...ICON} /> },
    { path: "/neighbors", label: "Neighbors", icon: <PeopleIcon {...ICON} />, waiting: true },
  ],
  provider: [
    { path: "", label: "Home", icon: <HomeIcon {...ICON} /> },
    { path: "/bookings", label: "Bookings", icon: <BookmarkIcon {...ICON} />, waiting: true },
    { path: "/availabilities", label: "Availability", icon: <ClockIcon {...ICON} /> },
    { path: "/schedule", label: "Calendar", icon: <CalendarIcon {...ICON} /> },
  ],
};

/** A sidebar on wide screens. On phones, a bar across the top and tabs along the bottom. */
export default function PortalNav({
  role,
  firstName,
  lastName,
  status,
}: {
  role: "customer" | "provider";
  firstName: string;
  lastName: string;
  status: PortalStatus;
}) {
  const pathname = usePathname();
  const base = `/home/${role}`;
  const [{ notifications, waiting }, setLive] = useState(status);
  const accountMenu = useRef<HTMLDivElement>(null);

  useEffect(() => setLive(status), [status]);

  // A layout isn't rendered again when you move between pages, so ask for fresh counts.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    let stale = false;
    api<PortalStatus>("GET", "/api/notifications").then((res) => {
      if (res.ok && !stale) setLive(res.data);
    });
    return () => {
      stale = true;
    };
  }, [pathname]);

  const onProfile = pathname.startsWith(`${base}/profile`);

  return (
    <div className="sidebar">
      <Link href={base} className="sidebar-logo" aria-label="BTPHub home">
        <Image src={logo} alt="" height={40} priority />
      </Link>
      <NotificationBell
        notifications={notifications}
        onRead={() =>
          setLive((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }))
        }
      />

      <nav className="sidebar-nav" aria-label="Main">
        {LINKS[role].map((l) => {
          const active = l.path ? pathname.startsWith(base + l.path) : pathname === base;
          return (
            <Link
              key={l.label}
              href={base + l.path}
              className={"nav-item" + (active ? " nav-item--active" : "")}
              aria-current={active ? "page" : undefined}
            >
              {l.icon}
              <span>{l.label}</span>
              {"waiting" in l && waiting > 0 ? (
                <span className="nav-count">
                  {waiting}
                  <span className="sr-only"> waiting for you</span>
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <button
        className={"account" + (onProfile ? " account--active" : "")}
        popoverTarget="account-menu"
        aria-label={`Account menu for ${firstName} ${lastName}`}
      >
        <span className="account-avatar" aria-hidden="true">
          {(firstName[0] ?? "") + (lastName[0] ?? "")}
        </span>
        <span className="account-name">
          {firstName} {lastName}
          <small>{role === "provider" ? "Babysitter" : "Family"}</small>
        </span>
      </button>
      <div id="account-menu" popover="auto" className="popover popover--account" ref={accountMenu}>
        <Link href={`${base}/profile`} className="nav-item" onClick={() => accountMenu.current?.hidePopover()}>
          <PersonIcon {...ICON} /> Profile
        </Link>
        <LogoutLink>
          <LogoutIcon {...ICON} /> Log out
        </LogoutLink>
      </div>
    </div>
  );
}
