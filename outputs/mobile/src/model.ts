export interface Profile {
  width: number;
  height: number;
  fps: number;
  orientation: 'landscape' | 'portrait' | 'any';
  facing: 'environment';
  mimeTypes: string[];
}

export interface Task {
  id: string;
  specId: string;
  revision: number;
  key: string;
  title: string;
  category: string;
  description: string;
  instructions: string[];
  countries: string[];
  criteria: string[];
  consentVersion: string;
  mode: 'practice' | 'strict';
  minMs: number;
  maxMs: number;
  qualification: { minMs: number; maxMs: number } | null;
  profiles: Profile[];
  compensation: string;
  sensorSummary: string;
}

export interface Contributor {
  name: string;
  country: string;
  consent: boolean;
}

export interface Assignment {
  task: Task;
  acceptedAt: number;
  contributor: Contributor;
}

export interface Draft {
  id: string;
  task: Task;
  qualification: boolean;
  createdAt: number;
  state: 'recording' | 'interrupted' | 'saved';
  reason?: string;
  elapsedMs?: number;
  mimeType?: string;
  settings?: {width?: number; height?: number; frameRate?: number; facingMode?: string};
  playbackSize?: {width: number; height: number};
  bytes?: number;
  blob?: Blob;
}
