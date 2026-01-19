export interface User {
  id: string;
  email: string;
  fullName: string;
  balance: number;
  pin: string;
  rfidUuid?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RFID {
  id: string;
  uuid: string;
  userId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  litres: number;
  amount: number;
  previousBalance: number;
  newBalance: number;
  status: "completed" | "failed" | "pending";
  createdAt: Date;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
}

export interface TransactionRequest {
  userId: string;
  litres: number;
  pin: string;
}

export interface RechargeRequest {
  userId: string;
  amount: number;
}

export interface WebSocketMessage {
  type: "rfid_scanned" | "transaction_complete" | "error" | "connection";
  data?: any;
  message?: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalTransactions: number;
  totalRevenue: number;
  activeRFIDs: number;
}
