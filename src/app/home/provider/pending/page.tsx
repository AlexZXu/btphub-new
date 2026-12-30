import { redirect } from "next/navigation";

// Requests moved into Bookings. Older notifications and emails still link here.
export default function ProviderPendingPage() {
  redirect("/home/provider/bookings?tab=requests");
}
