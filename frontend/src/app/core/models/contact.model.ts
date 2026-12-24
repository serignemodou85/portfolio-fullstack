export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface ContactCreatePayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  mission_type?: string;
  message: string;
  website?: string;
}

export interface ContactCreateResponse {
  id?: number;
  email_warning?: string;
  email_warning_codes?: string[];
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: ContactStatus;
  ip_address?: string;
  created_at: string;
  read_at?: string | null;
}
