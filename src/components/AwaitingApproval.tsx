import Link from "next/link";
import ResendConfirmation from "@/components/ResendConfirmation";
import { getNeighborhoodSummaries, getViewer } from "@/lib/data";
import type { INeighborhood } from "@/models";
import { User } from "@/models";

/** Stands in for pages a member can't use until their neighborhood approves them. */
export default async function AwaitingApproval({
  who,
  status,
}: {
  who: "customer" | "provider";
  status: "pending" | "declined" | "active";
}) {
  const viewer = await getViewer();
  const member = viewer?.customer ?? viewer?.provider;
  if (!viewer || !member) return null;

  const { _id, name } = member.neighborhood as INeighborhood;
  if (status === "declined") {
    return (
      <div className="content-box notice">
        <h1>Your request to join {name} wasn&apos;t approved</h1>
        <p>
          If you think that&apos;s a mistake, <Link href="/contact" className="link-green">write to us</Link> and
          we&apos;ll look into it.
        </p>
      </div>
    );
  }

  const [summaries, user] = await Promise.all([
    getNeighborhoodSummaries(),
    User.findById(viewer.session.userId).select("emailConfirmed").lean(),
  ]);
  const totals = summaries.find((n) => n.id === String(_id));
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

  return (
    <div className="content-box notice">
      <h1>You&apos;re waiting to join {name}</h1>
      <p>
        We&apos;ll email you once a local family or our team approves you.
      </p>
      {totals ? (
        <p>
          So far {name} has {count(totals.sitterCount, "sitter", "sitters")} and{" "}
          {count(totals.familyCount, "family", "families")}.
        </p>
      ) : null}
      {who === "customer" ? (
        <p>
          In the meantime, you can <Link href="/home/customer/profile" className="link-green">add your kids&apos; ages and house notes</Link>.
        </p>
      ) : (
        <p>
          In the meantime, you can <Link href="/home/provider/profile" className="link-green">fill in your profile and rates</Link>{" "}
          and <Link href="/home/provider/availabilities" className="link-green">set your hours</Link>.
        </p>
      )}
      {user && !user.emailConfirmed ? <ResendConfirmation email={viewer.session.email} /> : null}
    </div>
  );
}
