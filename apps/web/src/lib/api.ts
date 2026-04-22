import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002/api/v1/core';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export enum ScenarioType {
  SUCCESS = 'success',
  VALIDATION_ERROR = 'validation_error',
  SYSTEM_ERROR = 'system_error',
  SLOW_REQUEST = 'slow_request',
  TEAPOT = 'teapot',
}

export enum ScenarioStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface Scenario {
  id: string;
  name: string;
  type: ScenarioType;
  status: ScenarioStatus;
  startedAt: string;
  completedAt?: string;
  duration?: number;
  metadata: Record<string, unknown>;
}

export interface RunScenarioRequest {
  name?: string;
  metadata?: Record<string, unknown>;
}

export interface RunScenarioResponse {
  id: string;
  status: ScenarioStatus;
  startedAt: string;
}

// API functions
export const scenarioApi = {
  runScenario: async (type: ScenarioType, data: RunScenarioRequest = {}): Promise<RunScenarioResponse> => {
    const response = await api.post(`/api/scenarios/${type}/run`, data);
    return response.data;
  },

  getScenarios: async (): Promise<Scenario[]> => {
    const response = await api.get('/api/scenarios');
    return response.data;
  },

  getScenario: async (id: string): Promise<Scenario> => {
    const response = await api.get(`/api/scenarios/${id}`);
    return response.data;
  },
};
