// Shared storage for orders data
// In production, this would be replaced with API calls

import { addNotification } from './notificationsStorage'

const STORAGE_KEY = 'bebersih_admin_orders'

export interface OrderSummary {
  id: string
  customer: string
  service: string
  cleaner: string
  date: string
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled'
  amount: string
  jobCounted?: boolean // Track if this order has been counted for cleaner's totalJobs
}

// Initial orders data
const initialOrders: OrderSummary[] = [
  { id: 'ORD-2401', customer: 'John Doe', service: 'Deep Cleaning', cleaner: 'Maria Santos', date: '2024-01-10', status: 'Completed', amount: 'Rp 450,000' },
  { id: 'ORD-2402', customer: 'Sarah Wilson', service: 'Regular Cleaning', cleaner: 'Linda Chen', date: '2024-01-10', status: 'In Progress', amount: 'Rp 280,000' },
  { id: 'ORD-2403', customer: 'Michael Brown', service: 'Car Wash', cleaner: 'Robert Kim', date: '2024-01-09', status: 'Pending', amount: 'Rp 150,000' },
  { id: 'ORD-2404', customer: 'Emily Davis', service: 'Office Cleaning', cleaner: 'Ana Martinez', date: '2024-01-09', status: 'Completed', amount: 'Rp 680,000' },
  { id: 'ORD-2405', customer: 'David Lee', service: 'Deep Cleaning', cleaner: 'James Taylor', date: '2024-01-08', status: 'Cancelled', amount: 'Rp 450,000' },
  { id: 'ORD-2406', customer: 'Lisa Johnson', service: 'Regular Cleaning', cleaner: 'Sarah Kim', date: '2024-01-08', status: 'Pending', amount: 'Rp 280,000' },
  { id: 'ORD-2407', customer: 'Tom Wilson', service: 'Car Wash', cleaner: 'Mike Chen', date: '2024-01-07', status: 'Completed', amount: 'Rp 150,000' },
]

// Get all orders from storage
export const getOrders = (): OrderSummary[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
    // Initialize with default data
    setOrders(initialOrders)
    return initialOrders
  } catch (error) {
    console.error('Error reading orders from storage:', error)
    return initialOrders
  }
}

// Save orders to storage
export const setOrders = (orders: OrderSummary[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  } catch (error) {
    console.error('Error saving orders to storage:', error)
  }
}

// Update a single order's status
export const updateOrderStatus = (orderId: string, newStatus: OrderSummary['status']): void => {
  const orders = getOrders()
  const order = orders.find(o => o.id === orderId)
  const updatedOrders = orders.map(order => 
    order.id === orderId 
      ? { ...order, status: newStatus }
      : order
  )
  setOrders(updatedOrders)
  
  // Create notification for status change (admin only)
  if (order) {
    const statusMessages = {
      'Pending': 'Order is pending approval',
      'In Progress': 'Order is now in progress',
      'Completed': 'Order has been completed',
      'Cancelled': 'Order has been cancelled',
    }
    addNotification({
      type: 'order',
      title: `Order ${newStatus}`,
      message: `Order ${orderId} (${order.service}) - ${statusMessages[newStatus]}`,
      link: `/admin/orders/${orderId}`,
      role: 'admin',
    })
  }
  
  // Trigger storage event for cross-tab synchronization
  window.dispatchEvent(new Event('storage'))
}

// Get a single order by ID
export const getOrderById = (orderId: string): OrderSummary | undefined => {
  const orders = getOrders()
  return orders.find(order => order.id === orderId)
}

// Update a full order object (not just status)
export const updateOrder = (orderId: string, updatedOrder: Partial<OrderSummary>): void => {
  const orders = getOrders()
  const updatedOrders = orders.map(order => 
    order.id === orderId 
      ? { ...order, ...updatedOrder }
      : order
  )
  setOrders(updatedOrders)
  
  // Trigger storage event for cross-tab synchronization
  window.dispatchEvent(new Event('storage'))
  window.dispatchEvent(new Event('ordersUpdated'))
}
