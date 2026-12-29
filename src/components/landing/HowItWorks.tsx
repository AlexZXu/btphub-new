"use client";

import { useState } from "react";

const STEPS = {
  families: [
    { title: "Join your neighborhood", text: "Sign up with your address. A local family or our team will approve your account." },
    { title: "Request a sitter", text: "Compare profiles, rates and open hours. Choose a sitter and send the time you need." },
    { title: "Get your answer", text: "Once the sitter accepts, you're booked. It shows up on both your calendars." },
  ],
  sitters: [
    { title: "Join your neighborhood", text: "Sign up with your address. A local family or our team will approve your account." },
    { title: "Set your hours and rates", text: "Add the times you're free each week and what you charge for kids and pets." },
    { title: "Choose your jobs", text: "Families send you requests. Accept the ones that work for you and decline the rest." },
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
