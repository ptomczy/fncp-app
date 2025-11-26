export interface Spending {
  id: number;
  user_id: number;
  heading: string;
  amount: number;
  date: Date | string;
  created_at?: Date;
  updated_at?: Date;
}

export interface SpendingCreate {
  heading: string;
  amount: number;
  date?: Date | string;
}

export interface SpendingUpdate {
  heading?: string;
  amount?: number;
  date?: Date | string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
