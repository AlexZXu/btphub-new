import PortalShell from "@/components/PortalShell";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell role="customer">{children}</PortalShell>;
}
