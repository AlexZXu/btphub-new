import Link from "next/link";
import dayjs from "dayjs";
import type { CARE_NEEDS } from "@/lib/constants";
import type { NeighborhoodSummary } from "@/lib/data";

export default function NeighborhoodCard({
  nbh,
  need,
}: {
  nbh: NeighborhoodSummary;
  /** Set when the visitor filtered by a type of care. */
  need?: (typeof CARE_NEEDS)[number];
}) {
  const openDays = nbh.week.filter((d) => d.open).length;

  return (
    <article className="nbh-card">
      <div>
        <h3>{nbh.name}</h3>
        <div className="nbh-card-place">
          {nbh.city}, {nbh.stateCode} {nbh.zip}
        </div>
        {nbh.totalHomes ? (
          <div className="nbh-card-place">
            {nbh.totalHomes.toLocaleString("en-US")} homes{nbh.county ? `, ${nbh.county} County` : ""}
          </div>
        ) : null}
      </div>

      {nbh.sitterCount > 0 ? (
        <>
          <dl className="nbh-card-facts">
            <div>
              <dt>{nbh.sitterCount === 1 ? "Sitter" : "Sitters"}</dt>
              <dd>{nbh.sitterCount}</dd>
            </div>
            <div>
              <dt>{nbh.familyCount === 1 ? "Family" : "Families"}</dt>
              <dd>{nbh.familyCount}</dd>
            </div>
            {nbh.rateMin !== null ? (
              <div>
                <dt>Per hour, 1 kid</dt>
                <dd>{nbh.rateMin === nbh.rateMax ? `$${nbh.rateMin}` : `$${nbh.rateMin} to $${nbh.rateMax}`}</dd>
              </div>
            ) : null}
          </dl>
          {need ? (
            <div className="nbh-card-match">
              {nbh.needs[need.key]} of {nbh.sitterCount} available for {need.phrase}
            </div>
          ) : null}
          {openDays > 0 ? (
            <div>
              <div className="nbh-card-label">Sitters free in the next 7 days</div>
              <ol className="nbh-week">
                {nbh.week.map((d) => (
                  <li key={d.date} className={d.open ? "nbh-day nbh-day--open" : "nbh-day"}>
                    <span aria-hidden="true">{dayjs(d.date).format("dd")}</span>
                    <span className="sr-only">
                      {dayjs(d.date).format("dddd")}: {d.open ? "open" : "nothing open"}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
          <Link href={`/signup?nbh=${nbh.id}`} className="nbh-card-action">
            Join {nbh.name}
          </Link>
        </>
      ) : (
        <>
          <p className="nbh-card-empty">
            {nbh.familyCount > 0
              ? `${nbh.familyCount} ${nbh.familyCount === 1 ? "family has" : "families have"} joined, but no sitters yet.`
              : "Nobody has joined here yet. You can be the first."}
          </p>
          <div className="nbh-card-actions">
            <Link href={`/signup?role=provider&nbh=${nbh.id}`} className="nbh-card-action">
              Babysit here
            </Link>
            <Link href={`/signup?role=customer&nbh=${nbh.id}`} className="nbh-card-action">
              Join as a family
            </Link>
          </div>
        </>
      )}
    </article>
  );
}
