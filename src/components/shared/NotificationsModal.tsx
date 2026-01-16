import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, CheckCheck, Trash2, Bell } from 'lucide-react'
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  formatNotificationTime,
  getNotificationIcon,
  Notification,
} from '../../lib/notificationsStorage'

interface NotificationsModalProps {
  isOpen: boolean
  onClose: () => void
  role?: 'admin' | 'user' | 'cleaner'
}

const NotificationsModal = ({ isOpen, onClose, role = 'admin' }: NotificationsModalProps) => {
  const [notifications, setNotifications] = useState<Notification[]>(getNotifications(role))
  const [unreadCount, setUnreadCount] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    if (isOpen) {
      setNotifications(getNotifications(role))
      setUnreadCount(getNotifications(role).filter(n => !n.read).length)
    }
  }, [isOpen, role])

  // Listen for notification updates
  useEffect(() => {
    const handleNotificationUpdate = () => {
      setNotifications(getNotifications(role))
      setUnreadCount(getNotifications(role).filter(n => !n.read).length)
    }

    window.addEventListener('notificationsUpdated', handleNotificationUpdate)
    window.addEventListener(`notificationsUpdated_${role}`, handleNotificationUpdate)
    window.addEventListener('storage', handleNotificationUpdate)

    return () => {
      window.removeEventListener('notificationsUpdated', handleNotificationUpdate)
      window.removeEventListener(`notificationsUpdated_${role}`, handleNotificationUpdate)
      window.removeEventListener('storage', handleNotificationUpdate)
    }
  }, [role])

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markAsRead(notification.id, role)
      setNotifications(getNotifications(role))
      setUnreadCount(getNotifications(role).filter(n => !n.read).length)
    }
    
    // Only navigate if it's not a system notification and has a link
    if (notification.type !== 'system' && notification.link) {
      navigate(notification.link)
      onClose()
    }
  }

  const handleMarkAllRead = () => {
    markAllAsRead(role)
    setNotifications(getNotifications(role))
    setUnreadCount(0)
  }

  const handleDelete = (notificationId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    deleteNotification(notificationId, role)
    setNotifications(getNotifications(role))
    setUnreadCount(getNotifications(role).filter(n => !n.read).length)
  }

  const handleDeleteAll = () => {
    if (confirm('Are you sure you want to delete all notifications?')) {
      notifications.forEach(notif => deleteNotification(notif.id, role))
      setNotifications([])
      setUnreadCount(0)
    }
  }

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-0 lg:p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-none lg:rounded-xl shadow-2xl w-full h-full lg:h-auto lg:max-w-2xl lg:max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 lg:p-6 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Bell className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">All Notifications</h2>
              <p className="text-sm text-gray-600">
                {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="p-2 hover:bg-gray-200 rounded-lg transition"
                title="Mark all as read"
              >
                <CheckCheck className="w-5 h-5 text-gray-600" />
              </button>
            )}
            {notifications.length > 0 && (
              <button
                onClick={handleDeleteAll}
                className="p-2 hover:bg-gray-200 rounded-lg transition"
                title="Delete all notifications"
              >
                <Trash2 className="w-5 h-5 text-red-600" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-lg transition"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-4">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Bell className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">No notifications</p>
              <p className="text-sm text-gray-500">You're all caught up!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-4 rounded-lg border-2 transition cursor-pointer ${
                    !notification.read
                      ? 'bg-blue-50 border-blue-200 hover:bg-blue-100'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="text-3xl flex-shrink-0">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={`font-semibold ${
                              !notification.read ? 'text-gray-900' : 'text-gray-700'
                            }`}>
                              {notification.title}
                            </h3>
                            {!notification.read && (
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-3">
                            <p className="text-xs text-gray-400">
                              {formatNotificationTime(notification.timestamp)}
                            </p>
                            {notification.type !== 'system' && notification.link && (
                              <span className="text-xs text-emerald-600 font-medium">
                                Click to view →
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={(e) => handleDelete(notification.id, e)}
                          className="p-1.5 hover:bg-gray-200 rounded-lg transition flex-shrink-0"
                          title="Delete notification"
                        >
                          <X className="w-4 h-4 text-gray-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default NotificationsModal
