"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";

export default function FamilyProfileForm(props: { kidsAges: number[]; pets: string; houseNotes: string }) {
  const router = useRouter();
  const [ages, setAges] = useState(props.kidsAges.join(", "));
  const [pets, setPets] = useState(props.pets);
  const [houseNotes, setHouseNotes] = useState(props.houseNotes);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const kidsAges = ages.split(/[\s,]+/).filter(Boolean).map(Number);
    const res = await api("PUT", "/api/profile", { kidsAges, pets, houseNotes });
    setBusy(false);
    setResult(res.ok ? { ok: true, text: "Saved." } : { ok: false, text: res.error });
    if (res.ok) router.refresh();
  }

  return (
    <form className="profile-form" onSubmit={save}>
      <div className="field">
        <label htmlFor="ages">Kids&apos; ages</label>
        <input id="ages" className="input" placeholder="4, 7" value={ages} onChange={(e) => setAges(e.target.value)} />
        <div className="field-hint">Separate ages with commas. Use 0 for a baby.</div>
      </div>
      <div className="field">
        <label htmlFor="pets">Pets</label>
        <input id="pets" className="input" placeholder="One old beagle" value={pets} onChange={(e) => setPets(e.target.value)} />
        <div className="field-hint">Sitters see ages and pets with your request.</div>
      </div>
      <div className="field">
        <label htmlFor="house">House notes</label>
        <textarea
          id="house"
          className="input"
          rows={5}
          placeholder="Allergies, bedtime, where to park"
          value={houseNotes}
          onChange={(e) => setHouseNotes(e.target.value)}
        />
        <div className="field-hint">Only a sitter who has accepted your booking sees these, until the booking is over.</div>
      </div>
      {result ? (
        <div className={result.ok ? "form-ok" : "form-error"} role="status">{result.text}</div>
      ) : null}
      <button className="btn-cta" disabled={busy}>Save</button>
    </form>
  );
}
