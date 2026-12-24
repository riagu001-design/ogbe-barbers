export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  priceDisplay: string;
  basePricePence: number;
  durationMin: number;
}

// One flat £5 deposit per booking, however many services.
export const BOOKING_DEPOSIT_PENCE = 500;
