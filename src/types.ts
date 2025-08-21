export interface PhotoLocation {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

export interface GlobePoint extends PhotoLocation {
  size: number;
  color: string;
}

export interface GlobeCenter {
    latitude: number;
    longitude: number;
}

export interface GeminiResponse {
  locations: PhotoLocation[];
  center: GlobeCenter;
}

export enum AppPhase {
  LANDING,
  LOADING,
  RESULTS,
  AI_PLANNER,
  ABOUT,
  SERVICES,
  STREET_VIEW,
}

export interface WindowInstance {
  id: number;
  phase: AppPhase;
  title: string;
  position: { x: number; y: number };
  size: { width: number, height: number };
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  data: GeminiResponse | PhotoLocation | null;
  error: string | null;
}