export type GiftCard = {
  code: string; sessionId: string; created: string; test: boolean;
  amountPence: number; balancePence: number; uses: { date: string; pence: number }[];
  to: string; toEmail: string; from: string; message: string; buyerEmail: string; emailed?: boolean;
};
