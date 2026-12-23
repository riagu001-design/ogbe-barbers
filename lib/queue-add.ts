import "server-only";
import { randomBytes } from "crypto";
import { allServices } from "./services";
import { changeQueue } from "./queue";
import { Refused } from "./staff";
import { getTeam } from "./team";
import type { Ticket } from "./queue-types";

export async function addTicket(body: Record<string, unknown>, needPhone: boolean) {
  const text = (k: string, max: number) => String(body[k] ?? "").trim().slice(0, max);
  const name = text("name", 40), phone = text("phone", 20), want = text("barber", 60) || "any";
  const service = allServices.find((s) => s.id === body.service);
  if (name.length < 2) throw new Refused("Please enter a name.");
  if ((needPhone || phone) && !/^\+?[0-9 ()-]{10,20}$/.test(phone)) throw new Refused("Please enter a full telephone number.");
  if (!service) throw new Refused("Please choose a service.");
  if (want !== "any" && !(await getTeam()).some((m) => m.id === want && m.visible)) throw new Refused("Please choose your barber or stylist again.");
  const ticket: Ticket = { id: randomBytes(6).toString("hex"), key: randomBytes(12).toString("hex"), no: 0, name, phone, service: service.name, minutes: service.durationMin, pricePence: service.basePricePence, want, status: "waiting", started: 0, barber: "", barberName: "" };
  await changeQueue((items) => {
    const active = items.filter((t) => t.status === "waiting" || t.status === "serving");
    const digits = (p: string) => p.replace(/\D/g, "").slice(-10);
    if (phone && active.some((t) => digits(t.phone) === digits(phone))) throw new Refused("That telephone number is already in the queue.");
    if (active.length >= 30 || items.length >= 300) throw new Refused("The queue is full. Please call 07501 774197.");
    ticket.no = items.length + 1;
    return [...items, ticket];
  });
  return ticket;
}
