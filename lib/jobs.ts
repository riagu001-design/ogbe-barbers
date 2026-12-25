export const JOBS = [
  { title: "Professional Barber", type: "Full-Time / Commission", req: "Experienced in skin fades, beard sculpting & shape-ups. Strong client rapport." },
  { title: "Loctician", type: "Full-Time / Commission", req: "Skilled in starting, retwisting, maintaining and repairing locs." },
  { title: "Hairstylist", type: "Full-Time / Commission", req: "Confident with natural hair care, styling, washing and blow-drying." },
  { title: "Braider", type: "Full-Time / Commission", req: "Skilled in knotless braids, box braids, cornrows and twists." }
];

export const CV_LIMIT = 3 * 1024 * 1024;

export type Application = { id: string; created: string; job: string; name: string; phone: string; email: string; about: string; social?: string; cv?: { key: string; name: string } };
