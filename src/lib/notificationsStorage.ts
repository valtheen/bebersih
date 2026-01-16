// Shared storage for notifications
// In production, this would be replaced with API calls

const STORAGE_KEY_PREFIX = 'bebersih_notifications'

export type UserRole = 'admin' | 'user' | 'cleaner'

export interface Notification {
  id: string
  type: 'order' | 'payment' | 'user' | 'cleaner' | 'system' | 'promo'
  title: string
  message: string
  timestamp: string // ISO date string
  read: boolean
  link?: string // Optional link to related page
  icon?: string
  role: UserRole // Role target for this notification
}

// Get storage key for a specific role
const getStorageKey = (role: UserRole): string => {
  return `${STORAGE_KEY_PREFIX}_${role}`
}

// Get all notifications from storage for a specific role
export const getNotifications = (role: UserRole): Notification[] => {
  try {
    const stored = localStorage.getItem(getStorageKey(role))
    if (stored) {
      return JSON.parse(stored)
    }
    // Initialize with sample notifications based on role
    const initialNotifications: Notification[] = getInitialNotifications(role)
    setNotifications(initialNotifications, role)
    return initialNotifications
  } catch (error) {
    console.error('Error reading notifications from storage:', error)
    return []
  }
}

// Get initial notifications based on role
const getInitialNotifications = (role: UserRole): Notification[] => {
  if (role === 'admin') {
    return [
      {
        id: '1',
        type: 'order',
        title: 'New Order Received',
        message: 'Order ORD-001 has been placed by John Doe',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        read: false,
        link: '/admin/orders',
        role: 'admin',
      },
      {
        id: '2',
        type: 'payment',
        title: 'Payment Received',
        message: 'Payment of Rp 280,000 received for Order ORD-001',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        read: false,
        link: '/admin/orders',
        role: 'admin',
      },
      {
        id: '3',
        type: 'system',
        title: 'System Update',
        message: 'Platform maintenance scheduled for tonight at 2 AM',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        read: true,
        role: 'admin',
      },
    ]
  } else if (role === 'user') {
    return [
      {
        id: '1',
        type: 'order',
        title: 'Order Confirmed',
        message: 'Your order ORD-001 has been confirmed',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        read: false,
        link: '/user/requests',
        role: 'user',
      },
      {
        id: '2',
        type: 'order',
        title: 'Cleaner Assigned',
        message: 'Maria Santos has been assigned to your order',
        timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
        read: false,
        link: '/user/requests',
        role: 'user',
      },
    ]
  } else { // cleaner
    return [
      {
        id: '1',
        type: 'order',
        title: 'New Job Available',
        message: 'A new cleaning job is available in your area',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        read: false,
        link: '/cleaner/jobs/requests',
        role: 'cleaner',
      },
      {
        id: '2',
        type: 'payment',
        title: 'Payment Received',
        message: 'Payment of Rp 280,000 has been credited to your account',
        timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        read: false,
        link: '/cleaner/earnings',
        role: 'cleaner',
      },
    ]
  }
}

// Save notifications to storage for a specific role
export const setNotifications = (notifications: Notification[], role: UserRole): void => {
  try {
    localStorage.setItem(getStorageKey(role), JSON.stringify(notifications))
    // Trigger custom event for same-tab updates
    window.dispatchEvent(new Event(`notificationsUpdated_${role}`))
    window.dispatchEvent(new Event('notificationsUpdated'))
  } catch (error) {
    console.error('Error saving notifications to storage:', error)
  }
}

// Add a new notification
export const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): Notification => {
  const role = notification.role
  const notifications = getNotifications(role)
  const newNotification: Notification = {
    ...notification,
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    read: false,
    role,
  }
  const updatedNotifications = [newNotification, ...notifications]
  setNotifications(updatedNotifications, role)
  return newNotification
}

// Mark notification as read
export const markAsRead = (notificationId: string, role: UserRole): void => {
  const notifications = getNotifications(role)
  const updatedNotifications = notifications.map(notif =>
    notif.id === notificationId ? { ...notif, read: true } : notif
  )
  setNotifications(updatedNotifications, role)
}

// Mark all notifications as read
export const markAllAsRead = (role: UserRole): void => {
  const notifications = getNotifications(role)
  const updatedNotifications = notifications.map(notif => ({ ...notif, read: true }))
  setNotifications(updatedNotifications, role)
}

// Delete a notification
export const deleteNotification = (notificationId: string, role: UserRole): void => {
  const notifications = getNotifications(role)
  const updatedNotifications = notifications.filter(notif => notif.id !== notificationId)
  setNotifications(updatedNotifications, role)
}

// Get unread count
export const getUnreadCount = (role: UserRole): number => {
  const notifications = getNotifications(role)
  return notifications.filter(notif => !notif.read).length
}

// Get recent notifications (last N)
export const getRecentNotifications = (role: UserRole, limit: number = 10): Notification[] => {
  const notifications = getNotifications(role)
  return notifications.slice(0, limit)
}

// Format timestamp for display
export const formatNotificationTime = (timestamp: string): string => {
  const now = new Date()
  const notifTime = new Date(timestamp)
  const diffMs = now.getTime() - notifTime.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  return notifTime.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Get notification icon based on type
export const getNotificationIcon = (type: Notification['type']): string => {
  const icons = {
    order: '📦',
    payment: '💳',
    user: '👤',
    cleaner: '🧹',
    system: '⚙️',
    promo: '🎁',
  }
  return icons[type] || '🔔'
}
