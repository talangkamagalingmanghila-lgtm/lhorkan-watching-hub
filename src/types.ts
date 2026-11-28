export type CamSource = 'default' | 'webcam' | 'image';
export type PerformanceMode = 'high' | 'chill';

export interface QueueItem {
  id: string;
  videoId: string;
  url: string;
  label: string;
}

export interface OverlayConfig {
  creatorName: string;
  subtitle: string;
  promoLabel: string;
  camSource: CamSource;
  customAvatarDataUrl: string | null;
  performanceMode: PerformanceMode;
  upNextQueue: QueueItem[];
}

export interface EngagementState {
  liked: boolean;
  subscribed: boolean;
  bellActive: boolean;
}

export interface BurstParticle {
  id: string;
  x: number;
  y: number;
  symbol: string;
  color: string;
  bxMid: string;
  bxEnd: string;
  brotMid: string;
  brotEnd: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'cyan' | 'crimson' | 'emerald';
}
