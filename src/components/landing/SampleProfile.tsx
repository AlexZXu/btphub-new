// A made-up sitter. Real profiles are only shown to members, so the homepage
// uses an example that is labeled as one.
const RATES = [
  ["1 kid", "$15"],
  ["2 kids", "$18"],
  ["1 pet", "$9"],
];
const HOURS = [
  ["Tuesday", "3:30 to 6:00 PM"],
  ["Friday", "5:00 to 10:00 PM"],
  ["Saturday", "10:00 AM to 2:00 PM"],
];

export default function SampleProfile() {
  return (
    <section className="land-section land-section--warm">
      <div className="land-wrap sample">
        <div className="sample-text">
          <h2 className="land-h2">What you see once you join</h2>
          <p className="land-sub">
            Each sitter has a profile with their age, experience, rates and weekly hours, plus a few lines in their own
            words. Pick an open time and send a request.
          </p>
          <p className="land-sub">
            Profiles are for members only. Since our sitters are teenagers, you won&apos;t find their names or schedules
            anywhere on the public site.
          </p>
        </div>
        <figure className="sample-card">
          <figcaption>Example profile</figcaption>
          <div className="sample-top">
            <svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
              <circle cx="36" cy="36" r="36" fill="#d2e2a8" />
              <path d="M12 63c3-13 13-18 24-18s21 5 24 18a36 36 0 0 1-48 0z" fill="#ae8484" />
              <path d="M30 40h12v9a6 6 0 0 1-12 0z" fill="#d9a27c" />
              <circle cx="36" cy="30" r="13" fill="#e8b48e" />
              <path d="M22 31c-2-14 7-19 15-19 9 0 15 6 13 18-3-3-5-7-6-10-5 4-14 5-19 5-1 2-2 4-3 6z" fill="#5a3b2c" />
            </svg>
            <div>
              <div className="sample-name">Riley S.</div>
              <div className="land-sub">16 years old, babysitting for 2 years</div>
            </div>
          </div>
          <p className="sample-bio">
            I have two younger brothers, so I&apos;m used to noise. I like board games, baking and helping with
            fractions.
          </p>
          <div className="sample-cols">
            <dl>
              <div className="nbh-card-label">Hourly rates</div>
              {RATES.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <dl>
              <div className="nbh-card-label">Weekly hours</div>
              {HOURS.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </figure>
      </div>
    </section>
  );
}
