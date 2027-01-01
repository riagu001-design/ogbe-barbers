"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { pounds, total, type Entry } from "@/lib/staff-types";
import { byMethod, EntryList, jobCount, post, Totals } from "../../components/money";
import WalkInForm from "../../components/WalkInForm";

// A spreadsheet of the jobs on screen. Text that a spreadsheet would run as a formula is defused.
function download(list: Entry[]) {
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const money = (p: number) => (p / 100).toFixed(2);
  const rows = [["Date", "Team member", "Customer", "Service", "Type", "Paid by", "Gift card", "Paid", "Shop share", "Tax", "Take-home"],
    ...list.map((e) => [e.date, e.staffName, e.customer ?? "", e.services.join(", "), e.source === "walkin" ? "Walk-in" : "Booking", e.method ?? "", money(e.giftPence ?? 0), money(e.amountPence), money(e.shopPence), money(e.taxPence), money(e.workerPence)])];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  link.download = "ogbe-jobs.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function JobRecord({ team, entries, today }: { team: { id: string; name: string }[]; entries: Entry[]; today: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (body: object, done: string) => {
    setBusy(true);
    const problem = await post("/api/admin/staff", body);
    setBusy(false);
    setMessage(problem || done);
    if (!problem) router.refresh();
    return !problem;
  };

  return (
    <>
      {message && <p className="notice toast" role="status">{message}</p>}
      <section className="booking-group">
        <h2>Record a finished job</h2>
        <p className="hint">Only for someone who was not checked in above.</p>
        <WalkInForm team={team} busy={busy} save={(job) => send({ action: "walkin", ...job }, "Job recorded.")} />
      </section>
      <section className="booking-group">
        <h2>Jobs and money by team member</h2>
        <Totals owner entries={entries} today={today}>{(shown) => <>
          <p><strong>{jobCount(shown.length)}</strong> · {byMethod(shown)}</p>
          <ul className="job-sheet">
            {[...new Map([...team.map((p) => [p.id, p.name] as const), ...shown.map((e) => [e.staffId, e.staffName] as const)])].map(([id, name]) => {
              const mine = shown.filter((e) => e.staffId === id), t = total(mine);
              return (
                <li className="admin-card" key={id}>
                  <h3>{name}</h3>
                  <p><strong>{jobCount(mine.length)} · {pounds(t.amountPence)}</strong></p>
                  <p>{byMethod(mine)}</p>
                  <p>Shop {pounds(t.shopPence)} · Tax {pounds(t.taxPence)} · Take-home {pounds(t.workerPence)}</p>
                </li>
              );
            })}
          </ul>
          <h3>Every job</h3>
          {shown.length > 0 && <button type="button" className="btn" onClick={() => download(shown)}>Download spreadsheet</button>}
          <EntryList owner entries={shown} action={(e) => <button type="button" className="btn" disabled={busy} onClick={() => window.confirm(`Remove this ${pounds(e.amountPence)} payment for ${e.staffName}?`) && send({ action: "remove", id: e.id }, "Job removed.")}>Remove</button>} />
        </>}</Totals>
      </section>
    </>
  );
}
