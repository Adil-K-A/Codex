export interface Contact {
  id?: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

export interface ContactResponse {
  success: boolean;
  id: number;
  created_at: string;
}
