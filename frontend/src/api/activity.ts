import api from './axios';
import type { PaginatedResponse } from './companies';

export interface ActivityLog {
  id: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  model_name: string;
  object_id: string;
  object_repr: string;
  user_email: string;
  user_name: string;
  timestamp: string;
}

export interface ActivityParams {
  page?: number;
  page_size?: number;
  action?: string;
  model_name?: string;
}

export const getActivityLogs = (params?: ActivityParams) =>
  api.get<PaginatedResponse<ActivityLog>>('/activity/', { params });
