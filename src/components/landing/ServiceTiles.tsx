import Link from "next/link";
import { CARE_NEEDS, type CareNeed } from "@/lib/constants";

// Flat spot illustrations in the site's green and mauve, 120x84.
const ART: Record<CareNeed, React.ReactNode> = {
  babysitting: (
    <>
      <circle cx="42" cy="24" r="8" fill="#ae8484" />
      <circle cx="68" cy="24" r="8" fill="#ae8484" />
      <circle cx="42" cy="24" r="4" fill="#e9cfcf" />
      <circle cx="68" cy="24" r="4" fill="#e9cfcf" />
      <ellipse cx="55" cy="63" rx="20" ry="17" fill="#ae8484" />
      <ellipse cx="55" cy="65" rx="11" ry="11" fill="#e9cfcf" />
      <circle cx="55" cy="34" r="17" fill="#ae8484" />
      <ellipse cx="55" cy="40" rx="8" ry="6" fill="#e9cfcf" />
      <circle cx="49" cy="31" r="2" fill="#3c2a2a" />
      <circle cx="61" cy="31" r="2" fill="#3c2a2a" />
      <ellipse cx="55" cy="37.5" rx="2.6" ry="1.9" fill="#3c2a2a" />
      <rect x="82" y="60" width="20" height="20" rx="3" fill="#9ab87c" />
      <rect x="86" y="40" width="19" height="19" rx="3" fill="#d2e2a8" />
      <path d="M92 74l4-9 4 9M93.300 71h5.400" stroke="#2f4b2f" strokeWidth="1.800" fill="none" strokeLinecap="round" transform="translate(-4 0)" />
      <circle cx="95.500" cy="49.500" r="4.500" fill="none" stroke="#2f4b2f" strokeWidth="1.800" />
    </>
  ),
  "after-school": (
    <>
      <path d="M50 20a10 10 0 0 1 20 0" fill="none" stroke="#6b4444" strokeWidth="4" />
      <rect x="34" y="18" width="52" height="62" rx="16" fill="#9ab87c" />
      <path d="M34 42h52v-8a16 16 0 0 0-16-16H50a16 16 0 0 0-16 16z" fill="#86a468" />
      <rect x="43" y="51" width="34" height="21" rx="5" fill="#d2e2a8" />
      <path d="M43 58h34" stroke="#6f8a52" strokeWidth="2" />
      <rect x="55" y="37" width="10" height="10" rx="2" fill="#ae8484" />
      <path d="M94 30l7 3-14 44-6 5-1-8z" fill="#e6b65c" />
      <path d="M94 30l7 3 1.500-5-7-2.500z" fill="#ae8484" />
      <path d="M81 82l-1-8 3.500 1.200 1.500 3.300z" fill="#3c2a2a" />
    </>
  ),
  "date-night": (
    <>
      <circle cx="60" cy="42" r="37" fill="#3d4a5c" />
      <path d="M72 20a20 20 0 1 0 6 28 17 17 0 0 1-6-28z" fill="#f3e2ac" />
      <path d="M41 26l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500zM79 27l1 2.700 2.700 1-2.700 1-1 2.700-1-2.700-2.700-1 2.700-1zM38 50l1 2.700 2.700 1-2.700 1-1 2.700-1-2.700-2.700-1 2.700-1z" fill="#fff" />
      <path d="M36 70c4-7 12-7 15-3 4-6 14-5 16 2 5-3 12-1 14 3a37 37 0 0 1-45-2z" fill="#d2e2a8" />
    </>
  ),
  weekends: (
    <>
      <circle cx="90" cy="20" r="12" fill="#f0c75e" />
      <path d="M12 80c14-20 34-24 52-14 14-10 32-8 44 14z" fill="#9ab87c" />
      <path d="M46 8l19 22-15 24-20-20z" fill="#ae8484" />
      <path d="M46 8l4 46-20-20z" fill="#c9a0a0" />
      <path d="M50 54c6 5-3 9 3 14s-2 7 2 10" stroke="#6b4444" strokeWidth="1.800" fill="none" strokeLinecap="round" />
      <path d="M50 62l7-3-1 6zM54 71l-7-2 2 6z" fill="#d2e2a8" />
    </>
  ),
  pets: (
    <>
      <path d="M84 62c10-2 12-12 9-18" stroke="#b98a5e" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M42 80c-2-24 6-34 20-34s25 12 24 34z" fill="#c99b6d" />
      <path d="M54 80c0-13 3-19 9-19s9 6 9 19z" fill="#f1dfc8" />
      <circle cx="54" cy="32" r="18" fill="#c99b6d" />
      <path d="M38 22c-9 2-12 14-7 22 6 0 10-8 10-16zM69 22c9 2 12 14 7 22-6 0-10-8-10-16z" fill="#8f6440" />
      <ellipse cx="54" cy="40" rx="9" ry="7" fill="#f1dfc8" />
      <circle cx="47" cy="30" r="2.200" fill="#3c2a2a" />
      <circle cx="61" cy="30" r="2.200" fill="#3c2a2a" />
      <ellipse cx="54" cy="36.500" rx="3.200" ry="2.300" fill="#3c2a2a" />
      <path d="M43 50c7 5 16 5 23 0l1 5c-8 5-17 5-25 0z" fill="#7d9d5e" />
    </>
  ),
};

export default function ServiceTiles() {
  return (
    <section className="land-section land-section--warm land-section--tight" aria-label="Types of care">
      <div className="land-wrap service-tiles">
        {CARE_NEEDS.map((n) => (
          <Link key={n.key} href={`/neighborhoods?service=${n.key}`} className="service-tile">
            <span>{n.label}</span>
            <svg viewBox="0 0 120 84" width="120" height="84" aria-hidden="true">
              {ART[n.key]}
            </svg>
          </Link>
        ))}
      </div>
    </section>
  );
}
