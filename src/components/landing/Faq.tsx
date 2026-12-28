import Link from "next/link";

export default function Faq({ rateMin, rateMax }: { rateMin: number | null; rateMax: number | null }) {
  const items: { q: string; a: React.ReactNode }[] = [
    {
      q: "How much does a sitter cost?",
      a:
        rateMin !== null && rateMax !== null
          ? `Each sitter sets their own hourly rates. Right now they run from $${rateMin} to $${rateMax} an hour for one kid, and a little more for two.`
          : "Each sitter sets their own hourly rates, and you can see them before you send a request.",
    },
    { q: "How old are the sitters?", a: "Sitters have to be at least 13 to sign up. Each profile shows the sitter's age." },
    {
      q: "How do I pay?",
      a: "You pay your sitter directly, however the two of you like. BTPHub doesn't take or hold any money for a sit.",
    },
    {
      q: "Can I cancel a booking?",
      a: "Yes. Open Bookings and choose Cancel. Sitters can cancel too, so it helps to have a backup for a big night.",
    },
    {
      q: "Can I look at sitters before I sign up?",
      a: "You can see how many sitters a neighborhood has, their price range and which days are open. Individual profiles are for members.",
    },
    {
      q: "What if my neighborhood isn't listed?",
      a: (
        <>
          <Link href="/request-neighborhood">Send us a request</Link> with the name and ZIP code and we&apos;ll look at
          adding it.
        </>
      ),
    },
  ];

  return (
    <section id="faq" className="land-section land-section--warm">
      <div className="land-wrap faq">
        <div>
          <h2 className="land-h2">Questions people ask</h2>
          <p className="land-sub">
            Something else? <Link href="/contact">Write to us</Link>.
          </p>
        </div>
        <div>
          {items.map((i) => (
            <details key={i.q}>
              <summary>{i.q}</summary>
              <p className="land-sub">{i.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
