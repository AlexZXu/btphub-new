export const dynamic = "force-dynamic";

import Link from "next/link";
import PublicNavbar from "@/components/PublicNavbar";
import SiteFooter from "@/components/SiteFooter";
import NeighborhoodCard from "@/components/landing/NeighborhoodCard";
import NeighborhoodSearch from "@/components/landing/NeighborhoodSearch";
import { CARE_NEEDS } from "@/lib/constants";
import { getNeighborhoodSummaries } from "@/lib/data";

const MAX_CARDS = 12;

type Params = { q?: string | string[]; zip?: string | string[]; service?: string | string[] };
const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

function hrefFor(q: string, service?: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (service) params.set("service", service);
  const qs = params.toString();
  return qs ? `/neighborhoods?${qs}` : "/neighborhoods";
}

/** Neighborhood names by city, for the ones that don't get a card. */
function CityList({ rows }: { rows: { id: string; name: string; city: string; href: string; note: string }[] }) {
  const cities = [...new Set(rows.map((r) => r.city))].sort();
  return (
    <div className="nbh-cities">
      {cities.map((city) => (
        <section key={city}>
          <h3>{city}</h3>
          <ul>
            {rows
              .filter((r) => r.city === city)
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((r) => (
                <li key={r.id}>
                  <Link href={r.href}>{r.name}</Link>
                  <span>{r.note}</span>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default async function NeighborhoodsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, all] = await Promise.all([searchParams, getNeighborhoodSummaries()]);
  const q = first(params.q) || first(params.zip);
  const need = CARE_NEEDS.find((n) => n.key === first(params.service));

  const term = q.toLowerCase();
  const isZip = /^\d{3,5}$/.test(q);
  const inArea = !q
    ? all
    : all.filter((n) => (isZip ? n.zip.startsWith(q) : `${n.name}, ${n.city}`.toLowerCase().includes(term)));

  const count = (n: (typeof all)[number]) => (need ? n.needs[need.key] : n.sitterCount);
  const bySitters = [...all].sort((a, b) => count(b) - count(a));
  const matches = bySitters.filter((n) => inArea.includes(n) && count(n) > 0);
  // Searching for a place shows it even when nobody is there yet.
  const unstaffed = inArea.filter((n) => count(n) === 0);
  const cards = matches.slice(0, MAX_CARDS);
  const rest = matches.slice(MAX_CARDS);
  const notCovered = q !== "" && inArea.length === 0;
  const noneFit = !notCovered && matches.length === 0;
  const elsewhere = bySitters.filter((n) => !inArea.includes(n) && count(n) > 0).slice(0, 3);

  const heading = notCovered
    ? `We don't have a neighborhood for “${q}” yet`
    : isZip
      ? `Neighborhoods in ${q}`
      : q
        ? `Results for “${q}”`
        : need
          ? `Neighborhoods with sitters for ${need.phrase}`
          : "Neighborhoods with sitters";

  return (
    <>
      <PublicNavbar />
      <main>
        <section className="nbh-banner">
          <div className="land-wrap">
            <h1 className="font-display">Find a sitter</h1>
            <p className="nbh-banner-sub">Search your neighborhood to compare rates and open days, then join to book.</p>
            <NeighborhoodSearch key={q} defaultValue={q} service={need?.key} />
            <div className="nbh-filters" role="group" aria-label="Type of care">
              <Link href={hrefFor(q)} aria-current={need ? undefined : "true"}>
                Any care
              </Link>
              {CARE_NEEDS.map((n) => (
                <Link key={n.key} href={hrefFor(q, n.key)} aria-current={n === need ? "true" : undefined}>
                  {n.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="land-section land-section--results">
          <div className="land-wrap">
            <h2 className="land-h2 land-h2--sm">{heading}</h2>

            {notCovered ? (
              <div className="nbh-note">
                <p>Tell us about it and we&apos;ll look at adding it.</p>
                <Link
                  href={`/request-neighborhood?${new URLSearchParams(isZip ? { zip: q } : { name: q })}`}
                  className="btn-pill btn-pill--lime"
                >
                  Request this neighborhood
                </Link>
              </div>
            ) : null}
            {noneFit && need ? (
              <div className="nbh-note">
                <p>We couldn&apos;t find a sitter for {need.phrase} here.</p>
                <Link href={hrefFor(q)} className="btn-pill btn-pill--outline">
                  Show any care
                </Link>
              </div>
            ) : null}

            {cards.length > 0 ? (
              <div className="nbh-grid">
                {cards.map((n) => (
                  <NeighborhoodCard key={n.id} nbh={n} need={need} />
                ))}
              </div>
            ) : null}
            {rest.length > 0 ? (
              <>
                <h2 className="land-h2 land-h2--sm nbh-more-h">
                  {rest.length} more{need ? ` with sitters for ${need.phrase}` : ""}
                </h2>
                <CityList
                  rows={rest.map((n) => ({
                    ...n,
                    href: hrefFor(n.name, need?.key),
                    note: `${count(n)} ${count(n) === 1 ? "sitter" : "sitters"}`,
                  }))}
                />
              </>
            ) : null}
            {q && !need && unstaffed.length > 0 ? (
              <div className="nbh-grid">
                {unstaffed.map((n) => (
                  <NeighborhoodCard key={n.id} nbh={n} need={need} />
                ))}
              </div>
            ) : null}

            {(notCovered || noneFit) && elsewhere.length > 0 ? (
              <>
                <h2 className="land-h2 land-h2--sm nbh-more-h">
                  Other neighborhoods with sitters{need ? ` for ${need.phrase}` : ""}
                </h2>
                <div className="nbh-grid">
                  {elsewhere.map((n) => (
                    <NeighborhoodCard key={n.id} nbh={n} need={need} />
                  ))}
                </div>
              </>
            ) : null}

            {!q && unstaffed.length > 0 ? (
              <>
                <h2 className="land-h2 land-h2--sm nbh-more-h">
                  {need ? `No sitters for ${need.phrase} yet` : "Waiting for their first sitter"}
                </h2>
                <CityList rows={unstaffed.map((n) => ({ ...n, href: hrefFor(n.name), note: n.zip }))} />
              </>
            ) : null}

            {!notCovered ? (
              <p className="land-sub nbh-missing">
                Don&apos;t see yours? <Link href="/request-neighborhood">Request a neighborhood</Link>.
              </p>
            ) : null}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
