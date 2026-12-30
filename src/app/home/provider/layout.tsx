import PortalShell from "@/components/PortalShell";

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell role="provider">{children}</PortalShell>;
}
