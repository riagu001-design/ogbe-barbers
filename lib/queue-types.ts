export type Ticket = {
  id: string; key: string; no: number; name: string; phone: string; service: string; minutes: number; pricePence: number;
  want: string; status: "waiting" | "serving" | "done" | "left"; started: number; barber: string; barberName: string;
};
export type PublicQueue = {
  open: boolean;
  nextWait: number | null;
  serving: { no: number; name: string; barberName: string }[];
  waiting: { no: number; name: string; wait: number | null }[];
  booked: { time: string; staffName: string }[];
  me: { no: number; status: Ticket["status"]; ahead: number; wait: number | null; barberName: string } | null;
};

export const waitText = (m: number | null) => (m === null ? "Ask in the salon" : m < 5 ? "Next to the chair" : `About ${Math.round(m / 5) * 5} mins`);
