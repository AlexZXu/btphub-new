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
            "Sitters who live in your neighborhood",
            "Every sitter's rate, before you book",
            "Help for a night out or an afternoon after school",
            "Pet sitters, too",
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
            "Accept only the jobs you want",
            "Work close to home",
            "Block off time for exams and practice",
          ]}
          cta={{ href: "/signup?role=provider", label: "Sign up as a sitter" }}
          photo={sitterPark}
          alt="A young sitter on a picnic blanket in the park with a baby"
        />
      </div>
    </section>
  );
}
