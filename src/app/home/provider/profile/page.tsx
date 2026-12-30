import { redirect } from "next/navigation";
import PortalPage from "@/components/PortalPage";
import { getViewer } from "@/lib/data";
import { yearsSince } from "@/lib/time";
import type { INeighborhood } from "@/models";
import ProfileCard from "./ProfileCard";

export default async function ProviderProfilePage() {
  const viewer = await getViewer();
  if (!viewer?.provider) redirect("/login");
  const p = viewer.provider;

  return (
    <PortalPage title="Your profile">
      <ProfileCard
        profile={{
          firstName: viewer.session.firstName,
          lastName: viewer.session.lastName,
          email: viewer.session.email,
          neighborhood: (p.neighborhood as INeighborhood).name,
          birthday: p.birthday,
          age: yearsSince(p.birthday),
          years: yearsSince(p.startDate),
          startDate: p.startDate,
          rates: (p.rates ?? []).map((r) => ({ serviceType: r.serviceType, rate: r.rate })),
          editable: {
            headline: p.headline ?? "",
            bio: p.bio ?? "",
            phone: p.phone ?? "",
            schoolYear: p.schoolYear ?? "",
            minKidAge: p.minKidAge ?? 0,
            skills: p.skills ?? [],
            certifications: p.certifications ?? [],
          },
        }}
      />
    </PortalPage>
  );
}
