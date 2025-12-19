
export interface JaapState {
  currentMalaCount: number;
  totalMalas: number;
  overallTotal: number;
  stats: {
    daily: number;
    weekly: number;
    monthly: number;
    lastUpdated: string; // ISO Date
  };
  userName: string;
  tasks: SadhanaTask[];
}

export interface SadhanaTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface SpiritualQuote {
  text: string;
  source?: string;
}

export interface LeaderboardEntry {
  name: string;
  count: number;
  isUser?: boolean;
}
