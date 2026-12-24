export type Package = {
  id: string; kind: "membership" | "reward"; name: string; details: string; visible: boolean;
  pricePence: number; period: "month" | "year" | "once"; // memberships
  points: number; // rewards
};
export type PointLine = { id: string; date: string; points: number; note: string };
export type Membership = { packageId: string; name: string; status: "requested" | "active"; since: string; until: string; subscriptionId?: string; ending?: boolean };
export type PublicCustomer = { id: string; name: string; email: string; phone: string; points: PointLine[]; membership: Membership | null; number: string; since: string; photo: string };

export const REFERRAL_POINTS = 50;
export const PERIODS = { month: "a month", year: "a year", once: "one-off" };
export const balance = (c: { points: PointLine[] }) => c.points.reduce((n, p) => n + p.points, 0);
