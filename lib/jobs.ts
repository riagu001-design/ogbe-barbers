export const JOBS = [
  { title: "Master Barber / Fader", type: "Full-Time / Commission", req: "Experienced in skin fades, beard sculpting & shape-ups. Strong client rapport." },
  { title: "Lead Braider & Natural Hair Stylist", type: "Full-Time / Commission", req: "Proficiency in knotless braids, cornrows, twists and loc maintenance." },
  { title: "Salon Receptionist & Front-of-House", type: "Part-Time", req: "Professional customer service, booking management and walk-in coordination." }
];

export const CV_LIMIT = 3 * 1024 * 1024;

export type Application = { id: string; created: string; job: string; name: string; phone: string; email: string; about: string; cv?: { key: string; name: string } };
