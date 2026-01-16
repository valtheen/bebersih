// Shared storage for wallet system
// In production, this would be replaced with API calls

const STORAGE_KEY_PREFIX = 'bebersih_wallet'

export interface Wallet {
  userId: string
  userRole: 'user' | 'cleaner'
  balance: number
  transactions: Transaction[]
}

export interface Transaction {
  id: string
  type: 'credit' | 'debit' | 'refund' | 'payment'
  amount: number
  description: string
  orderId?: string
  requestId?: string
  status: 'completed' | 'pending' | 'cancelled'
  timestamp: string
  relatedUserId?: string // For payments between user and cleaner
}

// Get storage key for a user
// Use email as identifier for consistency across logins
const getStorageKey = (userId: string, userEmail?: string): string => {
  // If email is provided, use it for consistency (email doesn't change)
  // Otherwise fallback to userId
  const identifier = userEmail || userId
  return `${STORAGE_KEY_PREFIX}_${identifier}`
}

// Get wallet for a user
export const getWallet = (userId: string, userEmail?: string): Wallet | null => {
  try {
    // First try with email (most consistent identifier)
    if (userEmail) {
      const emailKey = getStorageKey(userId, userEmail)
      const storedByEmail = localStorage.getItem(emailKey)
      if (storedByEmail) {
        const wallet = JSON.parse(storedByEmail)
        // Update userId if it changed (but keep same wallet data)
        if (wallet.userId !== userId) {
          wallet.userId = userId
          setWallet(wallet, userEmail)
        }
        return wallet
      }
    }
    
    // Fallback: try with userId only (for backward compatibility)
    const userIdKey = getStorageKey(userId)
    const storedByUserId = localStorage.getItem(userIdKey)
    if (storedByUserId) {
      const wallet = JSON.parse(storedByUserId)
      // Migrate to email-based key if email is available
      if (userEmail && wallet.userId !== userId) {
        wallet.userId = userId
        // Move to email-based storage
        setWallet(wallet, userEmail)
        // Remove old userId-based storage
        localStorage.removeItem(userIdKey)
      }
      return wallet
    }
    
    // If email provided but no wallet found, try to find by email in all wallets
    if (userEmail) {
      // Search all localStorage keys for this email
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith(STORAGE_KEY_PREFIX) && key.includes(userEmail)) {
          const stored = localStorage.getItem(key)
          if (stored) {
            const wallet = JSON.parse(stored)
            // Found wallet with this email, migrate to new key
            wallet.userId = userId
            setWallet(wallet, userEmail)
            // Remove old key
            localStorage.removeItem(key)
            return wallet
          }
        }
      }
    }
    
    return null
  } catch (error) {
    console.error('Error reading wallet from storage:', error)
    return null
  }
}

// Save wallet to storage
export const setWallet = (wallet: Wallet, userEmail?: string): void => {
  try {
    // Use email if available for consistent storage key
    const storageKey = getStorageKey(wallet.userId, userEmail)
    localStorage.setItem(storageKey, JSON.stringify(wallet))
    window.dispatchEvent(new Event(`walletUpdated_${wallet.userId}`))
    window.dispatchEvent(new Event('walletUpdated'))
  } catch (error) {
    console.error('Error saving wallet to storage:', error)
  }
}

// Initialize wallet for a user
export const initializeWallet = (userId: string, userRole: 'user' | 'cleaner', initialBalance: number = 0, userEmail?: string): Wallet => {
  const existingWallet = getWallet(userId, userEmail)
  if (existingWallet) {
    // Update userId if it changed
    if (existingWallet.userId !== userId) {
      existingWallet.userId = userId
      setWallet(existingWallet, userEmail)
    }
    return existingWallet
  }
  
  const newWallet: Wallet = {
    userId,
    userRole,
    balance: initialBalance,
    transactions: [],
  }
  setWallet(newWallet, userEmail)
  return newWallet
}

// Add transaction to wallet
export const addTransaction = (
  userId: string,
  transaction: Omit<Transaction, 'id' | 'timestamp'>,
  userEmail?: string
): Transaction => {
  const wallet = getWallet(userId, userEmail)
  if (!wallet) {
    throw new Error('Wallet not found')
  }

  const newTransaction: Transaction = {
    ...transaction,
    id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  }

  // Update balance based on transaction type
  if (transaction.type === 'credit' || transaction.type === 'refund') {
    wallet.balance += transaction.amount
  } else if (transaction.type === 'debit' || transaction.type === 'payment') {
    wallet.balance -= transaction.amount
  }

  wallet.transactions = [newTransaction, ...wallet.transactions]
  setWallet(wallet, userEmail)

  return newTransaction
}

// Process payment from user to cleaner
export const processPayment = (
  userId: string,
  cleanerId: string,
  amount: number,
  orderId: string,
  requestId?: string,
  userEmail?: string,
  cleanerEmail?: string
): { userTransaction: Transaction; cleanerTransaction: Transaction } => {
  const userWallet = getWallet(userId, userEmail)
  const cleanerWallet = getWallet(cleanerId, cleanerEmail)

  if (!userWallet || !cleanerWallet) {
    throw new Error('Wallet not found')
  }

  if (userWallet.balance < amount) {
    throw new Error('Insufficient balance')
  }

  // Debit from user
  const userTransaction = addTransaction(userId, {
    type: 'payment',
    amount,
    description: `Payment for order ${orderId}`,
    orderId,
    requestId,
    status: 'completed',
    relatedUserId: cleanerId,
  }, userEmail)

  // Credit to cleaner
  const cleanerTransaction = addTransaction(cleanerId, {
    type: 'credit',
    amount,
    description: `Payment received for order ${orderId}`,
    orderId,
    requestId,
    status: 'completed',
    relatedUserId: userId,
  }, cleanerEmail)

  return { userTransaction, cleanerTransaction }
}

// Refund payment (for complaints)
export const refundPayment = (
  userId: string,
  cleanerId: string,
  amount: number,
  orderId: string,
  reason: string,
  userEmail?: string,
  cleanerEmail?: string
): { userRefund: Transaction; cleanerDebit: Transaction } => {
  // Refund to user
  const userRefund = addTransaction(userId, {
    type: 'refund',
    amount,
    description: `Refund for order ${orderId}: ${reason}`,
    orderId,
    status: 'completed',
    relatedUserId: cleanerId,
  }, userEmail)

  // Debit from cleaner
  const cleanerDebit = addTransaction(cleanerId, {
    type: 'debit',
    amount,
    description: `Refund deducted for order ${orderId}: ${reason}`,
    orderId,
    status: 'completed',
    relatedUserId: userId,
  }, cleanerEmail)

  return { userRefund, cleanerDebit }
}

// Top up wallet
export const topUpWallet = (userId: string, amount: number, method: string = 'Bank Transfer', userEmail?: string): Transaction => {
  return addTransaction(userId, {
    type: 'credit',
    amount,
    description: `Top up via ${method}`,
    status: 'completed',
  }, userEmail)
}
