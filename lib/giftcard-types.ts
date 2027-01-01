export type GiftCard = {
  code: string; sessionId: string; created: string; test: boolean;
  amountPence: number; balancePence: number; uses: { date: string; pence: number; ref?: string }[]; // ref = the job it paid for
  to: string; toEmail: string; from: string; message: string; buyerEmail: string; emailed?: boolean;
};

// The eight characters that identify a card, however it was typed or scanned (the QR code holds a web address).
export const cardKey = (s: string) => {
  const found = s.toUpperCase().match(/OGBE[-\s]*([A-Z0-9]{4})[-\s]*([A-Z0-9]{4})/);
  const key = found ? found[1] + found[2] : s.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^OGBE/, "");
  return key.length === 8 ? key : "";
};
