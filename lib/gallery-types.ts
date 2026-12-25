export type Photo = { src: string; title: string; desc?: string };

// The salon pictures shown until the owner makes a change.
export const starterPhotos: Photo[] = [
  { src: "/images/hero.jpeg", title: "The Salon Floor", desc: "Arched mirrors under honeycomb lighting." },
  { src: "/images/salon-wide.jpeg", title: "The Stations", desc: "Gold slat walls, arch mirrors, and leather chairs." },
  { src: "/images/salon-vertical.jpeg", title: "Signature Barber Chair", desc: "Hexagonal honeycomb ceiling illumination." }
];
