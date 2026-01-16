import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { MessageCircle } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getConversations } from '../../lib/chatStorage'

const ChatListPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState<any[]>([])

  useEffect(() => {
    if (!user) return

    const loadConversations = () => {
      const convs = getConversations(user.id, user.email)
      setConversations(convs)
    }

    loadConversations()

    // Listen for updates
    const handleUpdate = () => {
      loadConversations()
    }
    window.addEventListener('chatUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('chatUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [user])

  const formatTime = (timestamp?: string) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) {
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    } else if (days === 1) {
      return 'Kemarin'
    } else if (days < 7) {
      return `${days} hari lalu`
    } else {
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
    }
  }

  return (
    <CleanerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chat</h1>
          <p className="text-gray-600">Percakapan dengan customer</p>
        </div>

        {conversations.length > 0 ? (
          <div className="space-y-3">
            {conversations.map((conv) => {
              const otherParticipant = user.role === 'cleaner' 
                ? { name: conv.participant1Name, role: conv.participant1Role }
                : { name: conv.participant2Name, role: conv.participant2Role }

              return (
                <Card
                  key={conv.id}
                  className="hover:shadow-md transition cursor-pointer"
                  onClick={() => navigate(`/cleaner/chat/${conv.id}${conv.requestId ? `/${conv.requestId}` : ''}`)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                        {otherParticipant.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-gray-900 truncate">
                            {otherParticipant.name}
                          </p>
                          {conv.unreadCount > 0 && (
                            <Badge className="bg-emerald-600 text-white">
                              {conv.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 truncate">
                          {conv.lastMessage || 'Belum ada pesan'}
                        </p>
                        {conv.lastMessageTime && (
                          <p className="text-xs text-gray-400 mt-1">
                            {formatTime(conv.lastMessageTime)}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Belum ada percakapan</p>
              <p className="text-sm text-gray-400 mt-2">
                Mulai chat dengan customer dari detail job
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </CleanerLayout>
  )
}

export default ChatListPage
