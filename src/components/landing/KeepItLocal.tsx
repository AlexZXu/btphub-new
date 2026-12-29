import { EyeOffIcon, HomeIcon, PersonIcon } from "@/components/icons";

// Only list rules the app enforces today.
const RULES = [
  { Icon: HomeIcon, title: "Every new member is approved", text: "A family in the neighborhood or our team approves each person who joins." },
  { Icon: EyeOffIcon, title: "Sitter profiles are private", text: "Only approved members of the same neighborhood can see them." },
  { Icon: PersonIcon, title: "Sitters are 13 or older", text: "Each profile shows the sitter's age." },
];

export default function KeepItLocal() {
  return (
    <section className="land-section">
      <div className="land-wrap">
        <h2 className="land-h2">Safety and privacy</h2>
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
