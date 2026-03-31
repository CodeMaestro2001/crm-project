import api from './axios';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  country: string;
  logo: string | null;
  contacts_count: number;
  created_at: string;
  updated_at: string;
}

export interface CompanyParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  industry?: string;
  country?: string;
}

export const getCompanies = (params?: CompanyParams) =>
  api.get<PaginatedResponse<Company>>('/companies/', { params });

export const getCompany = (id: string) =>
  api.get<Company>(`/companies/${id}/`);

export const createCompany = (data: Partial<Company> | FormData) =>
  api.post<Company>('/companies/', data);

export const updateCompany = (id: string, data: Partial<Company> | FormData) =>
  api.patch<Company>(`/companies/${id}/`, data);

export const deleteCompany = (id: string) =>
  api.delete<void>(`/companies/${id}/`);
