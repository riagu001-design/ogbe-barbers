import type { PublicCustomer } from "@/lib/package-types";

const month = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export default function MemberCard({ me, today }: { me: PublicCustomer; today: string }) {
  const m = me.membership;
  const plan = m?.status === "active" && (!m.until || m.until >= today) ? m.name : "Member";
  return (
    <div className="member-card">
      <div className="member-top">
        <img src="/home/img/emblem.webp" alt="" width="455" height="457" />
        <p className="member-brand"><strong>OGBE</strong><span>Barbers &amp; Salon</span></p>
        <p className="member-plan">{plan}</p>
      </div>
      <div className="member-body">
        {me.photo ? <img className="member-photo" src={me.photo} alt={me.name} /> : <div className="member-photo" aria-hidden="true">{me.name.charAt(0)}</div>}
        <div className="member-details">
          <p className="member-name">{me.name}</p>
          <dl>
            <div><dt>Member no.</dt><dd>{me.number}</dd></div>
            <div><dt>Since</dt><dd>{month(me.since)}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
