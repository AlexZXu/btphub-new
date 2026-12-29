"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";

export default function LogoutLink({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  async function logout() {
    const res = await api("POST", "/api/auth/logout");
    if (!res.ok) return alert(res.error);
    router.push("/");
    router.refresh();
  }
  return (
    <button className="nav-item" onClick={logout} style={{ textAlign: "left" }}>
      {children}
    </button>
  );
}
