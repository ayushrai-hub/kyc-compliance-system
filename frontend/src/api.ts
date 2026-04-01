import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

export interface PIIEntity {
  id: number;
  entity_type: string;
  entity_value_masked: string | null;
  confidence: string | null;
  start_pos: number | null;
  end_pos: number | null;
  created_at: string;
}

export interface DocumentData {
  id: number;
  filename: string;
  document_type: string | null;
  status: 'UPLOADED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REJECTED';
  is_valid: boolean;
  expiry_date: string | null;
  created_at: string;
  updated_at: string;
  entities: PIIEntity[];
}

export interface AuditLog {
  id: number;
  action: string;
  status: string;
  details: string | null;
  created_at: string;
}

export const endpoints = {
  upload: '/upload',
  documents: '/documents',
  audit: (id: number) => `/audit/${id}`,
  override: (id: number) => `/document/${id}/override`,
};
