import type { ServiceItem } from "./deposit";
import { barberingServices, salonServices } from "./menu";

// Built from the price list, so every service shown there can be booked.
// IDs follow list order for new entries; the original ones are kept.
const KEPT: Record<string, string> = {
  "Haircut Only": "b1", "Haircut & Beard": "b2", "Beard Only": "b3", "Shape Up": "b4", "Shape Up & Beard": "b5", "Women's Haircut": "b6",
  "Senior Citizens Haircut (Age 65+)": "b7", "Youth Haircut (Age 0–13 / Shape Up)": "b8", "Youth Haircut (Age 14–18)": "b9",
  "Dread Locs (Length & Style Dependent)": "b10", "Haircut & Tints": "b11", "Haircut & Relaxing": "b12", "Haircut, Relaxing & Tinting": "b13",
  "Cornrows": "s1", "Didi": "s2", "Ghana Weaving": "s3", "Box Braids": "s4", "Knotless Braids": "s5", "Boho Braids": "s6",
  "Twists": "s7", "Crochet Style": "s8", "Men's Cornrows": "s9", "Men's Box Braids": "s10", "Hair Wash & Blowdry": "s11"
};

const list = (items: typeof barberingServices, group: string): ServiceItem[] => items.map((s) => ({
  id: KEPT[s.name] ?? s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  category: `${group} - ${s.category}`, name: s.name, priceDisplay: s.price,
  basePricePence: Number(s.price.match(/\d+/)![0]) * 100, durationMin: parseInt(s.duration, 10)
}));

export const allServices: ServiceItem[] = [...list(barberingServices, "Barbering"), ...list(salonServices, "Salon")];
