import Image from "next/image";
import Link from "next/link";
import heroCare from "../../../public/hero-care.jpg";
import NeighborhoodSearch from "./NeighborhoodSearch";

export default function Hero({ stats }: { stats: { neighborhoods: number; sitters: number; sits: number } }) {
  const shown = [
    { n: stats.sitters, label: stats.sitters === 1 ? "sitter" : "sitters" },
    { n: stats.neighborhoods, label: stats.neighborhoods === 1 ? "neighborhood" : "neighborhoods" },
    { n: stats.sits, label: stats.sits === 1 ? "sit so far" : "sits so far" },
  ].filter((s) => s.n > 0);

  return (
    <section className="hero-full">
      <Image
        src={heroCare}
        alt="A babysitter reading a picture book with a young boy on the living room floor"
        fill
        priority
        sizes="100vw"
        className="hero-photo"
      />
      <div className="hero-scrim" aria-hidden="true" />
      <div className="land-wrap hero-content">
        <h1 className="font-display">Find a babysitter in your neighborhood</h1>
        <p className="hero-sub">
          Search your neighborhood to see how many teen sitters have joined, what they charge and which days they
          have open.
        </p>
        <div className="hero-panel">
          <NeighborhoodSearch />
          {shown.length > 0 ? (
            <dl className="hero-stats">
              {shown.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.n.toLocaleString("en-US")}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="hero-login">
          Want to babysit? <Link href="/signup?role=provider">Sign up as a sitter</Link>
        </div>
      </div>
    </section>
  );
}
