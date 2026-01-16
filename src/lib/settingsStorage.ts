// Shared storage for platform settings
// In production, this would be replaced with API calls

const STORAGE_KEY = 'bebersih_platform_settings'

export interface PlatformSettings {
  // General Settings
  general: {
    platformName: string
    supportPhone: string
    supportEmail: string
    businessHours: string
    maintenanceMode: boolean
    timezone: string
    currency: string
    language: string
  }
  
  // Payment Settings
  payment: {
    serviceFeePercentage: number
    serviceFeeFixed: number
    serviceFeeType: 'percentage' | 'fixed'
    paymentMethods: {
      creditCard: boolean
      debitCard: boolean
      eWallet: boolean
      bankTransfer: boolean
    }
    minimumOrderAmount: number
    autoApprovePayments: boolean
    paymentGateway: string
    withdrawalFeeBasic: number // Rp 2.500 for Basic tier
    withdrawalFeePremium: number // Rp 5.000 for Premium tier
    rushOrderFeeBasic: number // Rp 25.000 for Basic tier
    rushOrderFeePremium: number // Rp 50.000 for Premium tier
    insuranceFeeBasic: number // 2% for Basic tier
    insuranceFeePremium: number // 3% for Premium tier
  }
  
  // Notification Settings
  notifications: {
    emailNotifications: {
      enabled: boolean
      newOrder: boolean
      orderStatus: boolean
      paymentReceived: boolean
      promoCode: boolean
    }
    smsNotifications: {
      enabled: boolean
      newOrder: boolean
      orderStatus: boolean
      paymentReceived: boolean
    }
    pushNotifications: {
      enabled: boolean
      newOrder: boolean
      orderStatus: boolean
      promoCode: boolean
    }
  }
  
  // Security Settings
  security: {
    requireEmailVerification: boolean
    requirePhoneVerification: boolean
    twoFactorAuth: boolean
    sessionTimeout: number // in minutes
    passwordMinLength: number
    passwordRequireUppercase: boolean
    passwordRequireNumber: boolean
    passwordRequireSpecial: boolean
    maxLoginAttempts: number
    lockoutDuration: number // in minutes
  }
}

// Default settings
const defaultSettings: PlatformSettings = {
  general: {
    platformName: 'BEBERSIH',
    supportPhone: '+62 2112345678',
    supportEmail: 'support@bebersih.com',
    businessHours: 'Monday - Sunday, 8:00 AM - 8:00 PM',
    maintenanceMode: false,
    timezone: 'Asia/Jakarta',
    currency: 'IDR',
    language: 'id',
  },
  payment: {
    serviceFeePercentage: 5,
    serviceFeeFixed: 10000,
    serviceFeeType: 'fixed',
    paymentMethods: {
      creditCard: true,
      debitCard: true,
      eWallet: true,
      bankTransfer: true,
    },
    minimumOrderAmount: 50000,
    autoApprovePayments: false,
    paymentGateway: 'midtrans',
    withdrawalFeeBasic: 2500,
    withdrawalFeePremium: 5000,
    rushOrderFeeBasic: 25000,
    rushOrderFeePremium: 50000,
    insuranceFeeBasic: 2,
    insuranceFeePremium: 3,
  },
  notifications: {
    emailNotifications: {
      enabled: true,
      newOrder: true,
      orderStatus: true,
      paymentReceived: true,
      promoCode: true,
    },
    smsNotifications: {
      enabled: false,
      newOrder: true,
      orderStatus: false,
      paymentReceived: false,
    },
    pushNotifications: {
      enabled: true,
      newOrder: true,
      orderStatus: true,
      promoCode: true,
    },
  },
  security: {
    requireEmailVerification: true,
    requirePhoneVerification: false,
    twoFactorAuth: false,
    sessionTimeout: 60,
    passwordMinLength: 8,
    passwordRequireUppercase: true,
    passwordRequireNumber: true,
    passwordRequireSpecial: false,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
  },
}

// Get all settings from storage
export const getSettings = (): PlatformSettings => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const saved = JSON.parse(stored)
      // Merge with defaults to ensure all fields exist
      return {
        general: { ...defaultSettings.general, ...saved.general },
        payment: { 
          ...defaultSettings.payment, 
          ...saved.payment,
          withdrawalFeeBasic: saved.payment?.withdrawalFeeBasic ?? defaultSettings.payment.withdrawalFeeBasic,
          withdrawalFeePremium: saved.payment?.withdrawalFeePremium ?? defaultSettings.payment.withdrawalFeePremium,
          rushOrderFeeBasic: saved.payment?.rushOrderFeeBasic ?? defaultSettings.payment.rushOrderFeeBasic,
          rushOrderFeePremium: saved.payment?.rushOrderFeePremium ?? defaultSettings.payment.rushOrderFeePremium,
          insuranceFeeBasic: saved.payment?.insuranceFeeBasic ?? defaultSettings.payment.insuranceFeeBasic,
          insuranceFeePremium: saved.payment?.insuranceFeePremium ?? defaultSettings.payment.insuranceFeePremium,
        },
        notifications: { 
          emailNotifications: { ...defaultSettings.notifications.emailNotifications, ...saved.notifications?.emailNotifications },
          smsNotifications: { ...defaultSettings.notifications.smsNotifications, ...saved.notifications?.smsNotifications },
          pushNotifications: { ...defaultSettings.notifications.pushNotifications, ...saved.notifications?.pushNotifications },
        },
        security: { ...defaultSettings.security, ...saved.security },
      }
    }
    // Initialize with default data
    setSettings(defaultSettings)
    return defaultSettings
  } catch (error) {
    console.error('Error reading settings from storage:', error)
    return defaultSettings
  }
}

// Save settings to storage
export const setSettings = (settings: PlatformSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    // Trigger custom event for same-tab updates
    window.dispatchEvent(new Event('settingsUpdated'))
  } catch (error) {
    console.error('Error saving settings to storage:', error)
  }
}

// Update specific section of settings
export const updateSettingsSection = <K extends keyof PlatformSettings>(
  section: K,
  data: Partial<PlatformSettings[K]>
): void => {
  const currentSettings = getSettings()
  const updatedSettings = {
    ...currentSettings,
    [section]: {
      ...currentSettings[section],
      ...data,
    },
  }
  setSettings(updatedSettings)
}

// Get specific section
export const getSettingsSection = <K extends keyof PlatformSettings>(
  section: K
): PlatformSettings[K] => {
  const settings = getSettings()
  return settings[section]
}

// Check if maintenance mode is enabled
export const isMaintenanceMode = (): boolean => {
  const settings = getSettings()
  return settings.general.maintenanceMode
}

// Get service fee amount
export const getServiceFee = (orderAmount: number): number => {
  const settings = getSettings()
  if (settings.payment.serviceFeeType === 'percentage') {
    return Math.round((orderAmount * settings.payment.serviceFeePercentage) / 100)
  } else {
    return settings.payment.serviceFeeFixed
  }
}

// Format currency - always IDR (Indonesian Rupiah)
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
  }).format(amount).replace('Rp', 'Rp')
}

// Format currency with symbol only - always Rp
export const formatCurrencySymbol = (): string => {
  return 'Rp'
}

// Get currency code - always IDR
export const getCurrency = (): string => {
  return 'IDR'
}

// Parse currency string to number (handles both IDR and USD formats)
export const parseCurrency = (currencyString: string): number => {
  // Remove currency symbols and formatting
  const numericValue = currencyString.replace(/[^\d,.-]/g, '').replace(/,/g, '')
  return parseFloat(numericValue) || 0
}

// Get withdrawal fee based on subscription tier
export const getWithdrawalFee = (isPremium: boolean): number => {
  const settings = getSettings()
  return isPremium ? settings.payment.withdrawalFeePremium : settings.payment.withdrawalFeeBasic
}

// Get rush order fee based on subscription tier
export const getRushOrderFee = (isPremium: boolean): number => {
  const settings = getSettings()
  const baseFee = isPremium ? settings.payment.rushOrderFeePremium : settings.payment.rushOrderFeeBasic
  // Premium users get 50% discount
  return isPremium ? Math.round(baseFee * 0.5) : baseFee
}

// Get insurance fee percentage based on subscription tier
export const getInsuranceFeePercentage = (isPremium: boolean): number => {
  const settings = getSettings()
  const basePercentage = isPremium ? settings.payment.insuranceFeePremium : settings.payment.insuranceFeeBasic
  // Premium users get 50% discount on insurance fee
  return isPremium ? basePercentage * 0.5 : basePercentage
}

// Calculate insurance fee amount
export const getInsuranceFee = (orderAmount: number, isPremium: boolean): number => {
  const percentage = getInsuranceFeePercentage(isPremium)
  return Math.round((orderAmount * percentage) / 100)
}
