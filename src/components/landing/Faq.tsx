import Link from "next/link";

export default function Faq({ rateMin, rateMax }: { rateMin: number | null; rateMax: number | null }) {
  const items: { q: string; a: React.ReactNode }[] = [
    {
      q: "How much does a sitter cost?",
      a:
        rateMin !== null && rateMax !== null
          ? `Sitters set their own rates. Right now they charge $${rateMin} to $${rateMax} an hour for one kid, and a little more for two.`
          : "Sitters set their own hourly rates. You can see each sitter's rate before you send a request.",
    },
    { q: "How do I pay?", a: "Pay your sitter directly, in whatever way works for you both. BTPHub doesn't handle payments." },
    { q: "Can I cancel a booking?", a: "Yes. Open Bookings and choose Cancel any time before it starts. Sitters can cancel too." },
    {
      q: "What if my neighborhood isn't listed?",
      a: (
        <>
          <Link href="/request-neighborhood">Send us its name and ZIP code</Link> and we&apos;ll look at adding it.
        </>
      ),
    },
  ];

  return (
    <section id="faq" className="land-section land-section--warm">
      <div className="land-wrap faq">
        <div>
          <h2 className="land-h2">Common questions</h2>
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
