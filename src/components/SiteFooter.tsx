import Link from "next/link";

const COLUMNS = [
  {
    title: "Families",
    links: [
      ["/neighborhoods?service=babysitting", "Find a sitter"],
      ["/neighborhoods?service=pets", "Find a pet sitter"],
      ["/signup?role=customer", "Sign up as a family"],
    ],
  },
  {
    title: "Sitters",
    links: [
      ["/signup?role=provider", "Sign up to babysit"],
      ["/#how-it-works", "How it works"],
    ],
  },
  {
    title: "Neighborhoods",
    links: [
      ["/neighborhoods", "See all neighborhoods"],
      ["/request-neighborhood", "Request yours"],
    ],
  },
  {
    title: "Help",
    links: [
      ["/#faq", "Common questions"],
      ["/contact", "Contact us"],
      ["/login", "Log in"],
      ["/forgot-password", "Forgot password"],
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="land-wrap site-foot-main">
        <div>
          <div className="site-foot-name">BTPHub</div>
          <div className="site-foot-place">Atlanta, Georgia</div>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <div className="site-foot-h">{c.title}</div>
            {c.links.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="site-foot-legal">
        <div className="land-wrap">© {new Date().getFullYear()} BTPHub</div>
      </div>
    </footer>
  );
}
