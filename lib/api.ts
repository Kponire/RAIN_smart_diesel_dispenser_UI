import axios from 'axios'
import type {
  User,
  RFID,
  Transaction,
  AuthResponse,
  TransactionRequest,
  RechargeRequest,
  DashboardStats,
} from '@/lib/types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if available
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Auth APIs
export const authAPI = {
  register: async (data: {
    email: string
    password: string
    fullName: string
    pin: string
  }): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },

  adminLogin: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/admin-login', { email, password })
    return response.data
  },

  forgotPassword: async (email: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/forgot-password', { email })
    return response.data
  },

  resetPassword: async (token: string, password: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/reset-password', { token, password })
    return response.data
  },

  verifyRFID: async (uuid: string): Promise<{ success: boolean; user?: User; message: string }> => {
    const response = await api.post('/auth/verify-rfid', { uuid })
    return response.data
  },

  verifyPin: async (userId: string, pin: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/verify-pin', { userId, pin })
    return response.data
  },
}

// User APIs
export const userAPI = {
  getProfile: async (): Promise<User> => {
    const response = await api.get('/users/profile')
    return response.data
  },

  getTransactions: async (userId: string): Promise<Transaction[]> => {
    const response = await api.get(`/users/${userId}/transactions`)
    return response.data
  },

  recharge: async (data: RechargeRequest): Promise<{ success: boolean; newBalance: number; message: string }> => {
    const response = await api.post('/users/recharge', data)
    return response.data
  },
}

// Transaction APIs
export const transactionAPI = {
  create: async (data: TransactionRequest): Promise<{ 
    success: boolean
    transaction: Transaction
    message: string 
  }> => {
    const response = await api.post('/transactions', data)
    return response.data
  },

  getAll: async (): Promise<Transaction[]> => {
    const response = await api.get('/transactions')
    return response.data
  },
}

// Admin APIs
export const adminAPI = {
  getUsers: async (): Promise<User[]> => {
    const response = await api.get('/admin/users')
    return response.data
  },

  updateUser: async (userId: string, data: Partial<User>): Promise<User> => {
    const response = await api.put(`/admin/users/${userId}`, data)
    return response.data
  },

  deleteUser: async (userId: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/admin/users/${userId}`)
    return response.data
  },

  getRFIDs: async (): Promise<RFID[]> => {
    const response = await api.get('/admin/rfids')
    return response.data
  },

  createRFID: async (uuid: string): Promise<RFID> => {
    const response = await api.post('/admin/rfids', { uuid })
    return response.data
  },

  updateRFID: async (rfidId: string, data: Partial<RFID>): Promise<RFID> => {
    const response = await api.put(`/admin/rfids/${rfidId}`, data)
    return response.data
  },

  deleteRFID: async (rfidId: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/admin/rfids/${rfidId}`)
    return response.data
  },

  assignRFID: async (rfidId: string, userId: string): Promise<RFID> => {
    const response = await api.post(`/admin/rfids/${rfidId}/assign`, { userId })
    return response.data
  },

  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/admin/stats')
    return response.data
  },

  getAllTransactions: async (): Promise<Transaction[]> => {
    const response = await api.get('/admin/transactions')
    return response.data
  },
}

export default api