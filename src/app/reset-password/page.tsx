"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import { api } from "@/lib/client-api";

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== again) return setError("The two passwords don't match.");
    setBusy(true);
    const res = await api("POST", "/api/auth/reset-password", { token, password });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.push("/login?reset=1");
  }

  return (
    <AuthCard title="Pick a New Password" subtitle="At least 6 characters, with a letter, a number and a symbol.">
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
        <div className="field">
          <label htmlFor="password">New password</label>
          <input id="password" type="password" className="input" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="again">New password again</label>
          <input id="again" type="password" className="input" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} required />
        </div>
        {error ? <div className="form-alert" role="alert">{error}</div> : null}
        <button className="btn-cta" disabled={busy}>Change Password</button>
      </form>
      <div className="auth-foot">
        Link not working? <Link href="/forgot-password">Get a new one</Link>
      </div>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
