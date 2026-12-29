"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { CERTIFICATIONS, SCHOOL_YEARS, SKILLS } from "@/lib/constants";

export interface SitterFields {
  headline: string;
  bio: string;
  phone: string;
  schoolYear: string;
  minKidAge: number;
  skills: string[];
  certifications: string[];
}

function Checks({ legend, options, value, onChange }: {
  legend: string;
  options: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <fieldset className="checks">
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o}>
          <input
            type="checkbox"
            checked={value.includes(o)}
            onChange={(e) => onChange(e.target.checked ? [...value, o] : value.filter((v) => v !== o))}
          />
          {o}
        </label>
      ))}
    </fieldset>
  );
}

export default function SitterProfileForm({ initial, onClose }: { initial: SitterFields; onClose: () => void }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof SitterFields>(key: K, value: SitterFields[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await api("PATCH", "/api/profile", form);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.refresh();
    onClose();
  }

  return (
    <form className="profile-form" onSubmit={save}>
      <div className="field">
        <label htmlFor="headline">Headline</label>
        <input id="headline" className="input" maxLength={80} placeholder="Big sister of three, free most weekends" value={form.headline} onChange={(e) => set("headline", e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="bio">About you</label>
        <textarea id="bio" className="input" rows={4} maxLength={600} value={form.bio} onChange={(e) => set("bio", e.target.value)} />
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="school">School year</label>
          <select id="school" className="input select" value={form.schoolYear} onChange={(e) => set("schoolYear", e.target.value)}>
            <option value="">Not shown</option>
            {SCHOOL_YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="min-age">Youngest age you&apos;ll sit for</label>
          <input id="min-age" type="number" min={0} max={17} className="input" value={form.minKidAge} onChange={(e) => set("minKidAge", Number(e.target.value))} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="phone">Phone</label>
        <input id="phone" type="tel" className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        <div className="field-hint">Only you can see this.</div>
      </div>
      <Checks legend="Good at" options={SKILLS} value={form.skills} onChange={(v) => set("skills", v)} />
      <Checks legend="Training" options={CERTIFICATIONS} value={form.certifications} onChange={(v) => set("certifications", v)} />
      {error ? <div className="form-error" role="alert">{error}</div> : null}
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn-action" disabled={busy}>Save profile</button>
        <button type="button" className="btn-action" style={{ background: "#c9c9c9" }} onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
