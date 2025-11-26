// User types
export interface User {
  id: number;
  email: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserRegistration {
  email: string;
  password: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

// Spending types
export interface Spending {
  id: number;
  user_id: number;
  heading: string;
  amount: number;
  date: Date;
  created_at: Date;
  updated_at: Date;
}

export interface SpendingCreate {
  heading: string;
  amount: number;
  date?: Date; // Optional, defaults to current date
}

export interface SpendingUpdate {
  heading?: string;
  amount?: number;
  date?: Date;
}

// Predefined Heading types
export interface PredefinedHeading {
  id: number;
  user_id: number;
  heading: string;
  display_order: number;
  created_at: Date;
}

export interface PredefinedHeadingCreate {
  heading: string;
  display_order?: number;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// JWT Payload
export interface JwtPayload {
  userId: number;
  email: string;
}

// Date range for exports
export interface DateRange {
  startDate: Date;
  endDate: Date;
}
