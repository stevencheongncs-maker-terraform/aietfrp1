
export interface PricePoint {
  date: string;
  price: number;
}

export interface WeeklyStat {
  week: string;
  top: number;
  drawdownLow: number;
  percentDrawdown: number;
}

export interface TrendItem {
  name: string;
  status: 'Bullish' | 'Bearish' | 'Neutral';
  description: string;
}

export interface MarketAnalysis {
  asset: string;
  currentPrice: number;
  rsiStatus: 'Oversold' | 'Neutral' | 'Overbought';
  macdTrend: 'Bullish' | 'Bearish' | 'Sideways';
  futureOutlook: string;
  keyLevels: {
    support: number[];
    resistance: number[];
  };
  historicalSeries: PricePoint[];
  weeklyStats: WeeklyStat[];
  trendAnalysis: TrendItem[]; // Top 8 Trends
  sources?: Array<{ web?: { uri?: string; title?: string } }>;
}

export type AssetType = 'QQQ' | 'BTC';

export enum Tone {
  DRAMATIC = 'Dramatic',
  COMEDIC = 'Comedic',
  PROFESSIONAL = 'Professional',
  INSPIRATIONAL = 'Inspirational'
}

export enum Duration {
  SHORT = 'Short (30s)',
  MEDIUM = 'Medium (60s)',
  LONG = 'Long (2m+)'
}

export interface ScriptRequest {
  scenario: string;
  tone: Tone;
  duration: Duration;
}

export interface Scene {
  number: number;
  setting: string;
  visual: string;
  audio: string;
  dialogue: string;
}

export interface VideoScript {
  title: string;
  overview: string;
  scenes: Scene[];
  secretToSuccess: string;
}

export type ViewMode = 'script' | 'market';
