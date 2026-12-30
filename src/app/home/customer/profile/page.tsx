import { redirect } from "next/navigation";
import PortalPage from "@/components/PortalPage";
import { getViewer } from "@/lib/data";
import type { INeighborhood } from "@/models";
import FamilyProfileForm from "./FamilyProfileForm";

export default async function CustomerProfilePage() {
  const viewer = await getViewer();
  if (!viewer?.customer) redirect("/login");
  const { customer, session } = viewer;

  return (
    <PortalPage title="Your family">
      <div className="content-box">
        <dl className="details">
          <div><dt>Name</dt><dd>{session.firstName} {session.lastName}</dd></div>
          <div><dt>Email</dt><dd>{session.email}</dd></div>
          <div><dt>Address</dt><dd>{customer.streetAddress}, {customer.city} {customer.zip}</dd></div>
          <div><dt>Neighborhood</dt><dd>{(customer.neighborhood as INeighborhood).name}</dd></div>
        </dl>
        <FamilyProfileForm
          kidsAges={customer.kidsAges ?? []}
          pets={customer.pets ?? ""}
          houseNotes={customer.houseNotes ?? ""}
        />
      </div>
    </PortalPage>
  );
}
