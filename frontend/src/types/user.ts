// src/types/user.ts

export type UserRole = 'paciente' | 'admin';

export interface User {
  userId: number;
  username: string;
  fullName?: string | null;
  role?: UserRole; // opcional, por si luego lo agregas en backend
}

export interface LoginResponse {
  token: string;
  user: User;
}
