export const DEFAULT_CATEGORIES = [
  { key: 'alimentos', label: 'Alimentos', icon: 'UtensilsCrossed', color: '#F59E0B' },
  { key: 'transporte', label: 'Transporte', icon: 'Car', color: '#8B5CF6' },
  { key: 'suscripciones', label: 'Suscripciones', icon: 'Radio', color: '#2563EB' },
  { key: 'servicios', label: 'Servicios', icon: 'Zap', color: '#EF4444' },
  { key: 'entretenimiento', label: 'Entretenimiento', icon: 'Gamepad2', color: '#EC4899' },
  { key: 'salud', label: 'Salud', icon: 'HeartPulse', color: '#16A34A' },
  { key: 'educacion', label: 'Educación', icon: 'GraduationCap', color: '#0EA5E9' },
  { key: 'hogar', label: 'Hogar', icon: 'Home', color: '#78716C' },
  { key: 'ropa', label: 'Ropa', icon: 'Shirt', color: '#A855F7' },
  { key: 'otros', label: 'Otros', icon: 'Ellipsis', color: '#6B7280' },
];

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface CreateExpenseData {
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface Category {
  key: string;
  label: string;
  icon: string;
  color: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type { User, LoginCredentials, RegisterData, AuthResponse, UpdateProfileData, ChangePasswordData } from './auth';
