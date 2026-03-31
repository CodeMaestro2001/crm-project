import api from './axios';
import type { PaginatedResponse } from './companies';

export interface Contact {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  company: string;
  company_name: string;
  created_at: string;
  updated_at: string;
}

export interface ContactParams {
  page?: number;
  page_size?: number;
  company?: string;
  search?: string;
  ordering?: string;
  full_name?: string;
  email?: string;
  role?: string;
}

export const getContacts = (params?: ContactParams) =>
  api.get<PaginatedResponse<Contact>>('/contacts/', { params });

export const createContact = (data: Partial<Contact>) =>
  api.post<Contact>('/contacts/', data);

export const updateContact = (id: string, data: Partial<Contact>) =>
  api.patch<Contact>(`/contacts/${id}/`, data);

export const deleteContact = (id: string) =>
  api.delete<void>(`/contacts/${id}/`);
