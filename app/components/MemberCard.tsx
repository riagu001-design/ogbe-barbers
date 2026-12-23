import type { PublicCustomer } from "@/lib/package-types";

const month = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default function MemberCard({ me, today }: { me: PublicCustomer; today: string }) {
  const m = me.membership;
  const plan = m?.status === "active" && (!m.until || m.until >= today) ? m.name : "Member";
  return (
    <div className="member-card">
      <div className="member-top">
        <img src="/home/img/word.webp" alt="OGBE Barbers & Salon" width="420" height="170" />
        <span>{plan}</span>
      </div>
      <div className="member-body">
        {me.photo ? <img className="member-photo" src={me.photo} alt={me.name} /> : <div className="member-photo" aria-hidden="true">{me.name.charAt(0)}</div>}
        <div>
          <p className="member-name">{me.name}</p>
          <p className="member-number">{me.number}</p>
          <p className="member-since">Joined {month(me.since)}</p>
        </div>
      </div>
    </div>
  );
}
