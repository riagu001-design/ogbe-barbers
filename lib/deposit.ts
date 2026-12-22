export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  priceDisplay: string;
  basePricePence: number;
  durationMin: number;
}

export function calculateDepositPence(service: ServiceItem): number {
  if (service.basePricePence <= 2000) {
    return 500;
  }
  if (service.basePricePence <= 5000) {
    return 1500;
  }
  return Math.round((service.basePricePence * 0.25) / 100) * 100;
}
