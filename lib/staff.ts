export interface StaffMember {
  id: string;
  name: string;
  nickname?: string;
  roleTitle: string;
  category: "barber" | "stylist" | "lead";
  specialisations: string[];
  bio: string;
  workingDays: string;
  workingHours: string;
  commissionSplit: string;
  deductions: string;
  avatarUrl: string;
}

export const staffDirectory: StaffMember[] = [
  {
    id: "lead-master-barber",
    name: "Kwame",
    nickname: "The Precision Architect",
    roleTitle: "Founder & Lead Master Barber",
    category: "lead",
    specialisations: [
      "Skin Fades & Tapers",
      "Signature Beard Sculpting",
      "Hot Towel Razor Shaves",
      "Hair Relaxing & Colour Tinting"
    ],
    bio: "With over 12 years of master craftsmanship across London and the West Midlands, Kwame established OGBE Barbers & Salon on Bridge Street to fuse African cultural excellence with modern luxury grooming.",
    workingDays: "Monday – Saturday",
    workingHours: "9:00 AM – 8:30 PM",
    commissionSplit: "Configurable / Shop Lead",
    deductions: "N/A",
    avatarUrl: "/images/hero.jpeg"
  },
  {
    id: "senior-barber-fade",
    name: "Marcus",
    nickname: "Fade Specialist",
    roleTitle: "Senior Barber & Grooming Specialist",
    category: "barber",
    specialisations: [
      "Drop & Low Skin Fades",
      "Precision Shape-Ups",
      "Beard Styling & Maintenance",
      "Youth & Senior Citizen Cuts"
    ],
    bio: "Marcus brings surgical accuracy to clippers, specializing in modern geometric shape-ups, classic afro tapers, and tailored youth styling.",
    workingDays: "Tuesday – Sunday",
    workingHours: "Tuesday–Sat: 9:00 AM – 8:30 PM | Sun: 10:00 AM – 6:30 PM",
    commissionSplit: "66.67% Barber / 33.33% Shop (2/3 Split)",
    deductions: "Card processing (1.75%) & Shop towel/blade supply fee",
    avatarUrl: "/images/hero.jpeg"
  },
  {
    id: "lead-braid-loc-stylist",
    name: "Amara",
    nickname: "Loc & Braid Queen",
    roleTitle: "Lead Braider & Loc Specialist",
    category: "stylist",
    specialisations: [
      "Knotless & Box Braids",
      "Boho & Two-Step Boho Braids",
      "Ghana Weaving & Didi",
      "Dread Loc Retwisting & Repair"
    ],
    bio: "Amara is a master of natural hair textures and protective styling, creating tension-free, long-lasting braids and healthy loc maintenance.",
    workingDays: "Monday – Saturday",
    workingHours: "9:00 AM – 8:00 PM",
    commissionSplit: "66.67% Stylist / 33.33% Shop (2/3 Split)",
    deductions: "Card processing fee (1.75%) & Premium hair product supplies",
    avatarUrl: "/images/salon-wide.jpeg"
  },
  {
    id: "protective-hairstylist",
    name: "Zara",
    nickname: "Natural Hair Artisan",
    roleTitle: "Creative Hair Stylist & Colorist",
    category: "stylist",
    specialisations: [
      "Fulani & Feed-in Braids",
      "Twists & Crochet Styling",
      "Children’s Braids with Beads",
      "Deep Conditioning Wash & Blowdry"
    ],
    bio: "Specializing in gentle styling for women and children, Zara combines modern beauty aesthetics with authentic African hair weaving techniques.",
    workingDays: "Wednesday – Sunday",
    workingHours: "Wed–Sat: 9:30 AM – 7:30 PM | Sun: 10:00 AM – 6:00 PM",
    commissionSplit: "66.67% Stylist / 33.33% Shop (2/3 Split)",
    deductions: "Card processing fee (1.75%) & Hair accessories/beads supply",
    avatarUrl: "/images/salon-vertical.jpeg"
  }
];
