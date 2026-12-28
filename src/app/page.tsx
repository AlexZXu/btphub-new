export const dynamic = "force-dynamic";

import Link from "next/link";
import PublicNavbar from "@/components/PublicNavbar";
import SiteFooter from "@/components/SiteFooter";
import Faq from "@/components/landing/Faq";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import KeepItLocal from "@/components/landing/KeepItLocal";
import NeighborhoodCard from "@/components/landing/NeighborhoodCard";
import SampleProfile from "@/components/landing/SampleProfile";
import ServiceTiles from "@/components/landing/ServiceTiles";
import WhyRows from "@/components/landing/WhyRows";
import { getNeighborhoodSummaries, getPublicStats } from "@/lib/data";

export default async function LandingPage() {
  const [summaries, stats] = await Promise.all([getNeighborhoodSummaries(), getPublicStats()]);
  const busiest = summaries
    .filter((n) => n.sitterCount > 0)
    .sort((a, b) => b.sitterCount - a.sitterCount)
    .slice(0, 6);

  return (
    <>
      <PublicNavbar overlay />
      <main>
        <Hero stats={stats} />
        <ServiceTiles />
        {busiest.length > 0 ? (
          <section className="land-section">
            <div className="land-wrap">
              <div className="land-head">
                <h2 className="land-h2">Neighborhoods with sitters</h2>
                <Link href="/neighborhoods" className="land-more">
                  See all {summaries.length}
                </Link>
              </div>
              <div className="nbh-grid">
                {busiest.map((n) => (
                  <NeighborhoodCard key={n.id} nbh={n} />
                ))}
              </div>
            </div>
          </section>
        ) : null}
        <HowItWorks />
        <WhyRows />
        <SampleProfile />
        <KeepItLocal />
        <Faq rateMin={stats.rateMin} rateMax={stats.rateMax} />
      </main>
      <SiteFooter />
    </>
  );
}
