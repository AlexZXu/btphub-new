import Link from "next/link";
import AuthCard from "@/components/AuthCard";

export default function NotFound() {
  return (
    <AuthCard title="We couldn't find that page" subtitle="The link may be old or mistyped.">
      <Link href="/" className="btn-cta">Go to the Homepage</Link>
      <div className="auth-foot">
        Think it should be here? <Link href="/contact">Tell us</Link>
      </div>
    </AuthCard>
  );
}
