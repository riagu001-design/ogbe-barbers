import type { ServiceItem } from "./deposit";

export const allServices: ServiceItem[] = [
  // Barbering
  { id: "b1", category: "Barbering - Adult", name: "Haircut Only", priceDisplay: "£17", basePricePence: 1700, durationMin: 30 },
  { id: "b2", category: "Barbering - Adult", name: "Haircut & Beard", priceDisplay: "£20", basePricePence: 2000, durationMin: 45 },
  { id: "b3", category: "Barbering - Adult", name: "Beard Only", priceDisplay: "£10", basePricePence: 1000, durationMin: 20 },
  { id: "b4", category: "Barbering - Adult", name: "Shape Up", priceDisplay: "£10", basePricePence: 1000, durationMin: 20 },
  { id: "b5", category: "Barbering - Adult", name: "Shape Up & Beard", priceDisplay: "£12", basePricePence: 1200, durationMin: 25 },
  { id: "b6", category: "Barbering - Women", name: "Women's Haircut", priceDisplay: "£15", basePricePence: 1500, durationMin: 30 },
  { id: "b7", category: "Barbering - Senior", name: "Senior Citizens (65+)", priceDisplay: "£12", basePricePence: 1200, durationMin: 30 },
  { id: "b8", category: "Barbering - Youth", name: "Youth (0–13 / Shape Up)", priceDisplay: "£12", basePricePence: 1200, durationMin: 25 },
  { id: "b9", category: "Barbering - Youth", name: "Youth (14–18)", priceDisplay: "£15", basePricePence: 1500, durationMin: 30 },
  { id: "b10", category: "Barbering - Locs", name: "Dread Locs", priceDisplay: "£60 – £200", basePricePence: 6000, durationMin: 120 },
  { id: "b11", category: "Barbering - Treatments", name: "Haircut & Tints", priceDisplay: "£35 – £50", basePricePence: 3500, durationMin: 60 },
  { id: "b12", category: "Barbering - Treatments", name: "Haircut & Relaxing", priceDisplay: "£30", basePricePence: 3000, durationMin: 60 },
  { id: "b13", category: "Barbering - Treatments", name: "Haircut, Relaxing & Tinting", priceDisplay: "£60", basePricePence: 6000, durationMin: 90 },

  // Salon & Braids
  { id: "s1", category: "Salon - Cornrows", name: "Cornrows", priceDisplay: "£20", basePricePence: 2000, durationMin: 45 },
  { id: "s2", category: "Salon - Cornrows", name: "Didi", priceDisplay: "£20", basePricePence: 2000, durationMin: 45 },
  { id: "s3", category: "Salon - Cornrows", name: "Ghana Weaving", priceDisplay: "£50+", basePricePence: 5000, durationMin: 90 },
  { id: "s4", category: "Salon - Braids", name: "Box Braids", priceDisplay: "£60 – £100", basePricePence: 6000, durationMin: 180 },
  { id: "s5", category: "Salon - Braids", name: "Knotless Braids", priceDisplay: "£70 – £120", basePricePence: 7000, durationMin: 210 },
  { id: "s6", category: "Salon - Braids", name: "Boho Braids", priceDisplay: "£80 – £140", basePricePence: 8000, durationMin: 240 },
  { id: "s7", category: "Salon - Twists", name: "Twists", priceDisplay: "£50 – £90", basePricePence: 5000, durationMin: 150 },
  { id: "s8", category: "Salon - Twists", name: "Crochet Style", priceDisplay: "£40 – £70", basePricePence: 4000, durationMin: 120 },
  { id: "s9", category: "Salon - Men's Styles", name: "Men's Cornrows", priceDisplay: "£40+", basePricePence: 4000, durationMin: 60 },
  { id: "s10", category: "Salon - Men's Styles", name: "Men's Box Braids", priceDisplay: "£35 – £60", basePricePence: 3500, durationMin: 90 },
  { id: "s11", category: "Salon - Care", name: "Hair Wash & Blowdry", priceDisplay: "£25", basePricePence: 2500, durationMin: 30 }
];
