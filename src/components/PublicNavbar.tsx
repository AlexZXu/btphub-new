"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CloseIcon, MenuIcon } from "@/components/icons";
import logo from "../../public/logo.png";

const LINKS = [
  ["/neighborhoods?service=babysitting", "Find a sitter"],
  ["/signup?role=provider", "Find a job"],
  ["/neighborhoods", "Neighborhoods"],
  ["/#how-it-works", "How it works"],
];

export default function PublicNavbar({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={
        "site-nav " +
        (overlay ? "site-nav--overlay" : "site-nav--solid") +
        (overlay && (scrolled || open) ? " site-nav--scrolled" : "")
      }
    >
      <div className="land-wrap site-nav-bar">
        <Link href="/" aria-label="BTPHub home" className="site-nav-home">
          <Image src={logo} alt="BTPHub" height={60} priority className="site-nav-logo" />
        </Link>
        <nav
          id="site-menu"
          className={"site-nav-menu" + (open ? " site-nav-menu--open" : "")}
          onClick={() => setOpen(false)}
        >
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="site-nav-link">
              {label}
            </Link>
          ))}
          <Link href="/login" className="btn-pill btn-pill--outline">
            Log in
          </Link>
          <Link href="/signup" className="btn-pill btn-pill--lime">
            Sign up
          </Link>
        </nav>
        <button
          type="button"
          className="site-nav-toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <CloseIcon size={26} stroke="currentColor" /> : <MenuIcon size={26} stroke="currentColor" />}
        </button>
      </div>
    </header>
  );
}
