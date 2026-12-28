"use client";

import { useState } from "react";

const STEPS = {
  families: [
    { title: "Join your neighborhood", text: "Sign up with your address and pick the neighborhood you live in." },
    { title: "Pick a sitter and a time", text: "Compare rates and open hours, then send a request for the time you need." },
    { title: "Wait for a yes", text: "When the sitter accepts, the booking goes on both of your calendars." },
  ],
  sitters: [
    { title: "Join your neighborhood", text: "You need to be 13 or older. Pick the neighborhood you live in." },
    { title: "Set your hours and rates", text: "Add the days you're free each week and what you charge for kids and pets." },
    { title: "Answer requests", text: "Families ask for a time. You accept the ones that work and pass on the rest." },
  ],
} as const;

export default function HowItWorks() {
  const [who, setWho] = useState<keyof typeof STEPS>("families");

  return (
    <section id="how-it-works" className="land-section land-steps-section">
      <div className="land-wrap">
        <div className="land-head land-head--center">
          <h2 className="land-h2">How it works</h2>
          <div className="land-switch" role="group" aria-label="Show steps for">
            {(["families", "sitters"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={who === k} onClick={() => setWho(k)}>
                {k === "families" ? "For families" : "For sitters"}
              </button>
            ))}
          </div>
        </div>
        <ol className="land-steps">
          {STEPS[who].map((s, i) => (
            <li key={s.title} className="land-step-card">
              <div className="land-step-num" aria-hidden="true">
                {i + 1}
              </div>
              <h3>{s.title}</h3>
              <p className="land-sub">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
