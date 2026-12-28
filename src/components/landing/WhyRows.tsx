import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import familyGame from "../../../public/family-game.jpg";
import sitterPark from "../../../public/sitter-park.jpg";
import { CheckSmallIcon } from "@/components/icons";

function Row({
  title,
  points,
  cta,
  photo,
  alt,
  flip = false,
}: {
  title: string;
  points: string[];
  cta: { href: string; label: string };
  photo: StaticImageData;
  alt: string;
  flip?: boolean;
}) {
  return (
    <div className={"feature-row" + (flip ? " feature-row--flip" : "")}>
      <div className="feature-img">
        <Image src={photo} alt={alt} fill sizes="(max-width: 920px) 100vw, 530px" />
      </div>
      <div className="feature-text">
        <h2 className="land-h2">{title}</h2>
        <ul>
          {points.map((p) => (
            <li key={p}>
              <span className="feature-check">
                <CheckSmallIcon size={15} aria-hidden="true" />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <Link href={cta.href} className="btn-pill btn-pill--lime">
          {cta.label}
        </Link>
      </div>
    </div>
  );
}

export default function WhyRows() {
  return (
    <section className="land-section">
      <div className="land-wrap feature-rows">
        <Row
          title="For families"
          points={[
            "You only see sitters from your own neighborhood",
            "Rates are listed before you ask",
            "Book one night out or a Tuesday afternoon",
            "Find someone for the dog, too",
          ]}
          cta={{ href: "/signup?role=customer", label: "Sign up as a family" }}
          photo={familyGame}
          alt="Parents and their two boys playing a board game at the coffee table"
        />
        <Row
          flip
          title="For sitters"
          points={[
            "Set your own hours and rates",
            "Say yes only to the jobs you want",
            "Work close enough to walk home",
            "Block off exam weeks and practice nights",
          ]}
          cta={{ href: "/signup?role=provider", label: "Sign up as a sitter" }}
          photo={sitterPark}
          alt="A young sitter on a picnic blanket in the park with a baby"
        />
      </div>
    </section>
  );
}
