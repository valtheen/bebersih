// Shared storage for withdrawal requests
// In production, this would be replaced with API calls

const STORAGE_KEY = 'bebersih_withdrawals'

export interface WithdrawalRequest {
  id: string
  userId: string
  userEmail?: string
  amount: number
  method: 'bank' | 'ewallet'
  methodName: string // e.g., "BCA", "GoPay", "OVO"
  accountNumber: string // Bank account number or e-wallet phone number
  accountName: string // Account holder name
  status: 'pending' | 'processing' | 'completed' | 'rejected' | 'cancelled'
  createdAt: string
  processedAt?: string
  rejectedAt?: string
  rejectionReason?: string
  adminNotes?: string
}

// Get all withdrawals
export const getWithdrawals = (): WithdrawalRequest[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
    return []
  } catch (error) {
    console.error('Error reading withdrawals from storage:', error)
    return []
  }
}

// Save withdrawals
export const setWithdrawals = (withdrawals: WithdrawalRequest[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(withdrawals))
    window.dispatchEvent(new Event('withdrawalsUpdated'))
  } catch (error) {
    console.error('Error saving withdrawals to storage:', error)
  }
}

// Create withdrawal request
export const createWithdrawalRequest = (
  userId: string,
  amount: number,
  method: 'bank' | 'ewallet',
  methodName: string,
  accountNumber: string,
  accountName: string,
  userEmail?: string
): WithdrawalRequest => {
  const withdrawals = getWithdrawals()
  
  const newWithdrawal: WithdrawalRequest = {
    id: `WD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId,
    userEmail,
    amount,
    method,
    methodName,
    accountNumber,
    accountName,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  
  withdrawals.push(newWithdrawal)
  setWithdrawals(withdrawals)
  
  return newWithdrawal
}

// Get withdrawals by user
export const getWithdrawalsByUserId = (userId: string, userEmail?: string): WithdrawalRequest[] => {
  const withdrawals = getWithdrawals()
  return withdrawals.filter(w => 
    w.userId === userId || (userEmail && w.userEmail === userEmail)
  )
}

// Update withdrawal status
export const updateWithdrawalStatus = (
  withdrawalId: string,
  status: WithdrawalRequest['status'],
  adminNotes?: string,
  rejectionReason?: string
): void => {
  const withdrawals = getWithdrawals()
  const withdrawal = withdrawals.find(w => w.id === withdrawalId)
  
  if (!withdrawal) return
  
  withdrawal.status = status
  
  if (status === 'completed') {
    withdrawal.processedAt = new Date().toISOString()
  } else if (status === 'rejected') {
    withdrawal.rejectedAt = new Date().toISOString()
    withdrawal.rejectionReason = rejectionReason
  }
  
  if (adminNotes) {
    withdrawal.adminNotes = adminNotes
  }
  
  setWithdrawals(withdrawals)
}

// Get withdrawal by ID
export const getWithdrawalById = (id: string): WithdrawalRequest | undefined => {
  const withdrawals = getWithdrawals()
  return withdrawals.find(w => w.id === id)
}
