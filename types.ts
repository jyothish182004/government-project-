export enum IncidentType {
  ACCIDENT = 'Accident',
  ROBBERY = 'Robbery',
  WEAPON = 'Weapon',
  UNCONSCIOUS = 'Unconscious Person',
  FIRE = 'Fire',
  OTHER = 'Other'
}

export enum IncidentStatus {
  NEW = 'New',
  INVESTIGATING = 'Investigating',
  RESOLVED = 'Resolved',
  DISMISSED = 'Dismissed'
}

export interface DetectedEvent {
  id: string;
  type: IncidentType;
  timestamp: number; // Seconds into the video
  description: string;
  confidence: 'High' | 'Medium' | 'Low';
  status: IncidentStatus;
}

export interface AnalysisResult {
  events: DetectedEvent[];
  summary: string;
}

export interface CameraInfo {
  id: string;
  location: string;
  ward: string;
  status: 'Online' | 'Offline' | 'Maintenance';
}
