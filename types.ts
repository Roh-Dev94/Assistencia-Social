
export enum ViewMode {
  PASTORAL = 'PASTORAL',
  TECHNICAL = 'TECHNICAL'
}

export enum AppTab {
  FORM = 'FORM',
  REPORT = 'REPORT',
  HISTORY = 'HISTORY'
}

export interface SocialEntry {
  id: string;
  timestamp: string;
  name: string;
  birthDate: string;
  address: string;
  phone: string;
  maritalStatus?: string;
  householdCount: number;
  cpf?: string;
  hasChildren: boolean;
  hasElderly: boolean;
  income?: string;
  workStatus?: string;
  demandType: string[];
  description: string;
  requestDetails: string;
  actionsTaken: string[];
  responsibleName: string;
  responsibleRole?: string;
  notes: string;
  followUpDate?: string;
}

export interface ReportSummary {
  period: string;
  institutionName: string;
  totalFamilies: number;
  totalIndividuals: number;
  foodBaskets: number;
  clothingItems: number;
  prayersOrVisits: number;
  volunteersCount: number;
  impactTestimonies: string;
  futureNeeds: string;
}
