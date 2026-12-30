import PortalNav from "@/components/PortalNav";
import { getSession } from "@/lib/auth";
import { getPortalStatus } from "@/lib/portal";

/** Menu and page area around every family and sitter page. */
export default async function PortalShell({
  role,
  children,
}: {
  role: "customer" | "provider";
  children: React.ReactNode;
}) {
  const [session, status] = await Promise.all([getSession(), getPortalStatus()]);
  return (
    <div className="shell">
      <PortalNav role={role} firstName={session?.firstName ?? ""} lastName={session?.lastName ?? ""} status={status} />
      <main className="shell-main">{children}</main>
    </div>
  );
}
