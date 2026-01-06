export enum JobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export enum InputType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
}

export enum AspectRatio {
  RATIO_16_9 = '16:9',
  RATIO_9_16 = '9:16',
  RATIO_1_1 = '1:1',
  RATIO_4_3 = '4:3',
  RATIO_3_4 = '3:4',
}

// Mapping user friendly names to actual API models
export const MODEL_MAPPING = {
  'Veo 3.1 Fast': 'veo-3.1-fast-generate-preview',
  'Veo 3.1': 'veo-3.1-generate-preview',
};

export type ModelKey = keyof typeof MODEL_MAPPING;

export interface JobConfig {
  prompt: string;
  inputType: InputType;
  model: string; // The actual API model string
  aspectRatio: AspectRatio;
  imageBase64?: string;
  imageMimeType?: string;
  quantity: number; // For creating multiple copies
}

export interface Job {
  id: string;
  config: JobConfig;
  status: JobStatus;
  videoUrl?: string;
  error?: string;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
}

export interface Stats {
  total: number;
  completed: number;
  failed: number;
  pending: number;
  processing: number;
}
