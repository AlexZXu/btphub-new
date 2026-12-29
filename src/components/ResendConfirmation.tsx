"use client";

import { useState } from "react";
import { api } from "@/lib/client-api";

export default function ResendConfirmation({ email }: { email: string }) {
  const [message, setMessage] = useState("");

  async function resend() {
    const res = await api("POST", "/api/auth/resend-confirmation");
    setMessage(res.ok ? "Sent. Check your inbox." : res.error);
  }

  return (
    <p>
      Please confirm your email with the link we sent to {email}.{" "}
      {message ? (
        <span role="status">{message}</span>
      ) : (
        <button type="button" className="link-green" onClick={resend}>
          Send it again
        </button>
      )}
    </p>
  );
}
