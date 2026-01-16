// Currency utility functions that use settings
import { formatCurrency, formatCurrencySymbol, getCurrency } from './settingsStorage'

// Re-export for convenience
export { formatCurrency, formatCurrencySymbol, getCurrency }

// Format price for display (with currency symbol)
export const formatPrice = (amount: number): string => {
  return formatCurrency(amount)
}

// Format price for input fields (just the number) - IDR only
export const formatPriceInput = (amount: number): string => {
  return amount.toLocaleString('id-ID')
}

// Parse input value to number - IDR only
export const parsePriceInput = (value: string): number => {
  const numericValue = value.replace(/\D/g, '')
  return parseFloat(numericValue) || 0
}
