import Image from "next/image";
import Link from "next/link";
import heroPhoto from "../../../public/hero.jpg";
import NeighborhoodSearch from "./NeighborhoodSearch";

export default function Hero() {
  return (
    <section className="hero-full">
      <Image
        src={heroPhoto}
        alt="Houses and tree-lined streets in a suburban neighborhood, seen from above"
        fill
        priority
        sizes="100vw"
        className="hero-photo"
      />
      <div className="hero-scrim" aria-hidden="true" />
      <div className="land-wrap hero-content">
        <h1 className="font-display">Find a babysitter in your neighborhood</h1>
        <p className="hero-sub">
          Whether it&apos;s date night or a busy afternoon, there&apos;s a teen nearby who&apos;d love to help.
        </p>
        <div className="hero-panel">
          <NeighborhoodSearch />
        </div>
        <div className="hero-login">
          Want to babysit? <Link href="/signup?role=provider">Sign up as a sitter</Link>
        </div>
      </div>
    </section>
  );
}
