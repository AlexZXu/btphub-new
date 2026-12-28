import { CalendarIcon, EyeOffIcon, HomeIcon, PersonIcon } from "@/components/icons";

// Only list rules the app enforces today. Member approval and reporting
// belong here once they are built (plan.md 2.2 and 2.4).
const RULES = [
  { Icon: HomeIcon, title: "One neighborhood at a time", text: "Families are only shown sitters who joined the same neighborhood they did." },
  { Icon: EyeOffIcon, title: "Sitters stay off the public site", text: "Without an account you can see totals for a neighborhood, never a name or a schedule." },
  { Icon: PersonIcon, title: "Sitters are 13 or older", text: "We ask for a date of birth at sign-up and turn away anyone younger." },
  { Icon: CalendarIcon, title: "Nothing is booked without a yes", text: "A request stays pending until the sitter accepts it. Either side can cancel later." },
];

export default function KeepItLocal() {
  return (
    <section className="land-section">
      <div className="land-wrap">
        <h2 className="land-h2">How we keep it local</h2>
        <div className="rules">
          {RULES.map(({ Icon, title, text }) => (
            <div key={title}>
              <span className="rules-icon">
                <Icon size={24} stroke="#2f4b2f" aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p className="land-sub">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
