export type PublicService = {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceFromCents: number;
  bookableOnline: boolean;
  requiresConsultation: boolean;
  consultationMessage: string | null;
};
